import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { digest, mergeNews, parsePage, relevant, safeUrl } from "../scripts/news-logic.mjs";
import { parseNews, staleNews } from "../src/lib/news-data.ts";
import { requestNewsPage } from "../scripts/news-request.mjs";

const app = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sources = JSON.parse(readFileSync(join(app, "src/content/news-sources.json"), "utf8"));
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const now = `${today}T00:00:00Z`, old = "2026-11-04T21:00:00Z";
const aade = sources[0], finance = sources[1];
const dmy = today.split("-").reverse().join("");
const article = `https://www.aade.gr/deltia-typoy-anakoinoseis/deltio-typoy-${dmy}`;
const html = (title) => `<main><a href='/deltia-typoy-anakoinoseis/deltio-typoy-${dmy}'><b>Δελτίο Τύπου</b><div class='subtitle'>${title}</div></a></main>`;
const rss = (host, title = "Παράταση για τους ιδιοκτήτες οχημάτων") => `<?xml version="1.0"?><rss><channel><item><title><![CDATA[${title}]]></title><link>https://${host}/vehicle-update/</link><pubDate>${new Date(`${today}T00:00:00Z`).toUTCString()}</pubDate><description><![CDATA[<p>Τέλη κυκλοφορίας &amp; myCAR.</p>]]></description></item></channel></rss>`;

test("Greek morphology, car and motorbike owner topics; no generic crime or transport spam", () => {
  for (const s of ["Παράταση για τους ιδιοκτήτες οχημάτων", "Μεταβιβάσεις των οχημάτων ψηφιακά", "Έλεγχοι για ανασφάλιστα οχήματα", "Νέα διαδικασία ΚΤΕΟ", "Τέλη κυκλοφορίας με τον μήνα", "Κινούμαι Ηλεκτρικά: νέες αιτήσεις", "Ανανέωση αδειών για μοτοσυκλέτες", "Αλλαγές για τις μοτοσικλέτες και τις άδειες", "Επιδότηση ηλεκτρικών αυτοκινήτων", "Νέος Κώδικας Οδικής Κυκλοφορίας"]) assert.equal(relevant(s), true, s);
  for (const s of ["Παράταση αιτήσεων αγροτικών ενισχύσεων", "Κατασχέθηκαν οχήματα με ναρκωτικά", "Διαγωνισμός προμήθειας οχημάτων", "Προσλήψεις οδηγών", "Νέα λεωφορεία στις αστικές συγκοινωνίες", "Τέλη κυκλοφορίας φορτηγών", "Νέος σιδηροδρομικός σταθμός"]) assert.equal(relevant(s), false, s);
  assert.equal(relevant("Νέα ψηφιακή υπηρεσία", "Μεταβιβάσεις ιδιωτικών αυτοκινήτων"), true);
  assert.equal(relevant("Σύμβαση παραχώρησης σιδηροδρομικού σταθμού", "Στοιχεία για την ολοκλήρωση της επένδυσης"), false);
  assert.equal(relevant("Στην κυκλοφορία η παράκαμψη Χανίων", "Νέο τμήμα του αυτοκινητοδρόμου για την οδική ασφάλεια"), false);
  assert.equal(relevant("Πάνω από 12.500 δωρεάν μετακινήσεις ΑμεΑ", "Νέα οχήματα και λεωφορεία με συστήματα ασφάλισης αμαξιδίων"), false);
});
test("AADE parser handles real nesting and quotes, and rejects broken or generic pages", () => {
  assert.equal(parsePage(html("Τέλη κυκλοφορίας με τον μήνα"), aade)[0].title, "Τέλη κυκλοφορίας με τον μήνα");
  assert.throws(() => parsePage("<main>Access denied</main>", aade));
  assert.throws(() => parsePage(html("Δελτίο Τύπου 05/12/2026"), aade));
});
test("RSS parsing preserves dates, decodes CDATA and checks source identity", () => {
  const [n] = parsePage(rss("minfin.gov.gr"), finance);
  assert.equal(n.date, today); assert.equal(n.title, "Παράταση για τους ιδιοκτήτες οχημάτων");
  assert.equal(n.summary, "Τέλη κυκλοφορίας & myCAR.");
  assert.throws(() => parsePage(rss("attacker.example"), finance));
  assert.throws(() => parsePage("<html>Subscribe for 100 euro</html>", finance));
  assert.throws(() => parsePage("<rss><channel><title>Feed temporarily unavailable</title></channel></rss>", finance));
  assert.equal(safeUrl("javascript:alert(1)", finance), null);
  assert.equal(safeUrl("https://minfin.gov.gr.attacker.example/a", finance), null);
  assert.equal(safeUrl("/article/?utm_source=x#content", finance), "https://minfin.gov.gr/article/");
});
test("Edited announcements replace by URL; old/future items expire", () => {
  const first = { date: today, title: "Τέλη κυκλοφορίας", url: article, source: "aade.gr" };
  const edited = { ...first, title: "Τέλη κυκλοφορίας: παράταση" };
  assert.notEqual(digest({ ...first, summary: "" }), digest({ ...edited, summary: "" }));
  const result = mergeNews([first, { ...first, url: "old", date: "2020-01-01" }], [edited, { ...first, url: "future", date: "2099-01-01" }], today);
  assert.equal(result.length, 1); assert.equal(result[0].title, edited.title);
});

function fixtureRun({ missing = [], previous } = {}) {
  const root = mkdtempSync(join(tmpdir(), "teli-news-test-"));
  for (const file of ["scripts/check-aade.mjs", "scripts/news-logic.mjs", "scripts/news-request.mjs", "functions/logic.js", "src/content/news-sources.json"]) {
    mkdirSync(dirname(join(root, file)), { recursive: true }); cpSync(join(app, file), join(root, file));
  }
  symlinkSync(join(app, "node_modules"), join(root, "node_modules"), "dir");
  writeFileSync(join(root, "package.json"), '{"type":"module"}');
  const seed = previous || { checkedAt: old, notices: [{ date: today, title: "Παλαιά ανακοίνωση για τέλη κυκλοφορίας", url: article, source: "aade.gr" }] };
  writeFileSync(join(root, "src/content/aade-data.ts"), `export const AADE_DATA = ${JSON.stringify(seed)};`);
  const fixtures = join(root, "fixtures"); mkdirSync(fixtures);
  for (const source of sources) for (const [i, url] of source.pages.entries()) {
    if (missing.includes(`${source.id}:${i}`)) continue;
    const body = source.format === "aade" ? html("Τέλη κυκλοφορίας: νέα ενημέρωση") : rss(source.hosts[0]);
    writeFileSync(join(fixtures, url.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "_") + ".html"), body);
  }
  const run = spawnSync(process.execPath, [join(root, "scripts/check-aade.mjs")], { env: { ...process.env, CHECK_FIXTURES: fixtures, GITHUB_ACTIONS: "", GITHUB_OUTPUT: "", GITHUB_STEP_SUMMARY: "" }, encoding: "utf8" });
  const text = readFileSync(join(root, "src/content/aade-data.ts"), "utf8");
  const data = JSON.parse(text.slice(text.indexOf("= {") + 2, text.lastIndexOf("}") + 1));
  rmSync(root, { force: true, recursive: true });
  return { run, data };
}
test("Collector publishes all sources, backfills relevant recent items, emits a valid public snapshot", () => {
  const { run, data } = fixtureRun(); assert.equal(run.status, 0, run.stderr);
  assert.equal(data.sources.length, 4); assert.equal(data.sources.every((s) => s.status === "ok"), true);
  assert.equal(data.notices.length, 4); assert.ok(parseNews(data)); assert.equal(staleNews({ checkedAt: data.checkedAt, newsSources: data.sources }), false);
  assert.equal(staleNews({ checkedAt: data.checkedAt, newsSources: data.sources }, Date.parse(data.attemptedAt) + 37 * 3600000), true);
  assert.equal("cc" in parseNews({ ...data, cc: { bad: "must not reach the calculator" } }), false);
});
test("One failed page preserves that source's date, other sources still publish, and the check fails", () => {
  const { run, data } = fixtureRun({ missing: ["aade:1"] });
  assert.equal(run.status, 1); assert.equal(data.checkedAt, old);
  assert.equal(data.sources.find((s) => s.id === "aade").status, "error");
  assert.equal(data.sources.find((s) => s.id === "finance").status, "ok");
  assert.equal(data.notices.length, 4); assert.ok(parseNews(data));
});
test("All sources failing retains news and freshness, never reports a successful check", () => {
  const missing = sources.flatMap((s) => s.pages.map((_, i) => `${s.id}:${i}`));
  const { run, data } = fixtureRun({ missing }); assert.equal(run.status, 1);
  assert.equal(data.checkedAt, old); assert.equal(data.notices.length, 1);
  assert.equal(data.sources.every((s) => s.status === "error"), true);
  assert.equal(staleNews({ checkedAt: data.checkedAt, newsSources: data.sources }), true);
});
test("Public snapshot rejects missing health, unsafe links, duplicates, unknown IDs and future stamps", () => {
  const { data } = fixtureRun();
  for (const mutate of [
    (d) => delete d.sources,
    (d) => d.notices[0].url = "javascript:alert(1)",
    (d) => d.sources[1] = d.sources[0],
    (d) => d.sources[0].id = "unknown",
    (d) => d.attemptedAt = "2099-01-01T00:00:00Z",
    (d) => d.notices[0].date = "2026-02-31",
    (d) => d.notices[0].date = "2099-01-01",
    (d) => d.notices.push(d.notices[0]),
    (d) => d.checkedAt = old,
  ]) { const d = structuredClone(data); mutate(d); assert.equal(parseNews(d), null); }
});

const response = (body, url = finance.pages[0], headers = {}) => {
  const r = new Response(body, { headers }); Object.defineProperty(r, "url", { value: url }); return r;
};
test("HTTP 200 challenge pages are retried and only a validated feed succeeds", async () => {
  let attempts = 0; const delays = [];
  const result = await requestNewsPage(finance.pages[0], finance, {
    fetchImpl: async () => response(++attempts === 1 ? "<html>Access verification required</html>" : rss("minfin.gov.gr")),
    pause: async (ms) => delays.push(ms),
  });
  assert.equal(attempts, 2); assert.deepEqual(delays, [5000]); assert.equal(result.length, 1);
});
test("Persistent malformed pages, off-source redirects and oversized responses fail after bounded retries", async () => {
  for (const make of [
    () => response("<html>Access denied</html>"),
    () => response(rss("minfin.gov.gr"), "https://attacker.example/feed"),
    () => response(rss("minfin.gov.gr"), "http://minfin.gov.gr/feed"),
    () => response("x", finance.pages[0], { "content-length": "2000001" }),
    () => response("x".repeat(2000001)),
  ]) {
    let attempts = 0;
    await assert.rejects(() => requestNewsPage(finance.pages[0], finance, { fetchImpl: async () => { attempts++; return make(); }, pause: async () => {} }));
    assert.equal(attempts, 2);
  }
});
