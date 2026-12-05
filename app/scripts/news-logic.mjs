import { load } from "cheerio";
import { createHash } from "node:crypto";

export const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const vehicle = /αυτοκινητ(?!οδρομ)|οχημ|μοτοσ[υι]κλετ|δικυκλ|επιβατικ|(?<!\p{L})ι\.?χ\.?(?!\p{L})/u;
const privateVehicle = /επιβατικ|μοτοσ[υι]κλετ|δικυκλ|(?<!\p{L})ι\.?χ\.?(?!\p{L})|mycar/u;
const subject = /ασφαλισ|ανασφαλισ|κτεο|μεταβιβασ|ταξινομ|ακινησι|πινακιδ|προθεσμ|παρατασ|προστιμ|απαλλαγ|επιδοτ|αποσυρ|αδει|φορτισ|ηλεκτροκιν|διασταυρω|ψηφιακ/u;
export function relevant(title, summary = "") {
  const heading = plain(title);
  const t = plain(`${title} ${summary.slice(0, 600)}`);
  // Exclude enforcement stories, tenders, buses and freight-only news, not legitimate owner penalties.
  if (/λαθρεμπορ|ναρκωτ|κατασχεθ|κατασχεση|συνεληφθ|συλληψ|διαγωνισμ|προσληψ/u.test(t)) return false;
  if (/λεωφορει|φορτηγ|σιδηροδρομ|μετρο|αστικ[α-ω]*\s+συγκοινων|δωρεαν\s+μετακινησ/u.test(t) && !privateVehicle.test(heading)) return false;
  return /τελ[α-ω]*\s+κυκλοφορ|mycar|myauto|κτεο|κωδικ[α-ω]*\s+οδικ[α-ω]*\s+κυκλοφορ/u.test(t)
    || /κινουμαι\s+ηλεκτρικα|ηλεκτροκινησ/u.test(t)
    || (vehicle.test(t) && subject.test(t));
}

export function safeUrl(value, source) {
  try {
    const u = new URL(value, source.url);
    if (u.protocol !== "https:" || !source.hosts.includes(u.hostname) || u.username || u.password) return null;
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (/^utm_|^fbclid$|^gclid$/i.test(k)) u.searchParams.delete(k);
    return u.href;
  } catch { return null; }
}
const clean = (s) => load(s || "").text().replace(/\s+/gu, " ").trim();
const dateOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
function item(source, url, title, date, summary = "") {
  url = safeUrl(url, source); title = clean(title);
  return url && title.length >= 8 && dateOk(date) ? { url, title: title.slice(0, 300), date, summary: clean(summary).slice(0, 1500), source: new URL(url).hostname.replace(/^www\./, ""), sourceId: source.id } : null;
}

export function parsePage(html, source) {
  const out = new Map();
  const add = (n) => { if (n) out.set(n.url, n); };
  if (source.format === "aade") {
    const $ = load(html);
    $("a[href]").each((_, el) => {
      const a = $(el), href = a.attr("href");
      const m = href.match(/\/deltia-typoy-anakoinoseis\/.*?(\d{2})(\d{2})(\d{4})(?:-\d+)?\/?$/);
      if (!m) return;
      const title = a.find(".subtitle").text() || a.text();
      // Generic release labels alone do not prove that the summary parser still works.
      if (/^\s*Δελτίο Τύπου\s+[\d/ .-]+\s*$/iu.test(title)) return;
      add(item(source, href, title, `${m[3]}-${m[2]}-${m[1]}`));
    });
  } else {
    if (!/<(?:rss|feed)\b/i.test(html)) throw new Error("Expected an RSS/Atom feed; received another page");
    const $ = load(html, { xml: true });
    $("item, entry").each((_, el) => {
      const a = $(el), link = a.find("link").first();
      const url = link.attr("href") || link.text();
      const rawDate = a.find("pubDate, published, updated, dc\\:date").first().text();
      const d = new Date(rawDate);
      const date = Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).format(d) : "";
      add(item(source, url, a.find("title").first().text(), date, a.find("description, summary").first().text()));
    });
  }
  if (!out.size) throw new Error("No dated announcements parsed; the source may have changed layout");
  return [...out.values()].slice(0, 100);
}

export const digest = (n) => createHash("sha256").update(`${n.date}\n${n.title}\n${n.summary}`).digest("hex");
export function mergeNews(existing, incoming, today) {
  const cutoff = new Date(`${today}T12:00:00Z`); cutoff.setUTCDate(cutoff.getUTCDate() - 180);
  const oldest = cutoff.toISOString().slice(0, 10);
  const byUrl = new Map();
  for (const n of [...existing, ...incoming]) {
    if (n.date < oldest || n.date > today) continue;
    const { date, title, url, source, sourceId } = n;
    byUrl.set(url || title, { date, title, url, source, ...(sourceId ? { sourceId } : {}) });
  }
  return [...byUrl.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)).slice(0, 40);
}
