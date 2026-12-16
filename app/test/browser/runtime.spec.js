import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const SITE = "/";
const src = readFileSync(new URL("../../src/content/aade-data.ts", import.meta.url), "utf8");
const news = JSON.parse(src.slice(src.indexOf("= {") + 2, src.lastIndexOf("}") + 1));
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem("teli.lang", "el");
    localStorage.setItem("teli.consent", "denied");
    localStorage.setItem("teli.consent.at", String(Date.now()));
  });
});
test("Malformed stored vehicles recover without losing the remaining valid car", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("teli.v3", JSON.stringify({ touched: true, active: "missing", months: "bad", vehicles: [null, { id: "car1", kind: "car", year: "2021", power: "ice", co2: "130", cc: "", name: 12 }] })));
  await page.goto(SITE);
  await expect(page.locator("#year")).toHaveValue("2021");
  await expect(page.locator("#answer")).toContainText("83,20");
  expect(errors).toEqual([]);
});
test("Blocked local storage does not prevent calculation", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
  });
  await page.goto(SITE);
  await page.getByRole("radio", { name: "Αυτοκίνητο", exact: true }).click();
  await page.locator("#year").fill("2021");
  await page.getByRole("radio", { name: "Βενζίνη, πετρέλαιο ή υγραέριο Τα περισσότερα οχήματα", exact: true }).click();
  await page.locator("#co2").fill("130");
  await expect(page.locator("#answer")).toContainText("83,20");
  expect(errors).toEqual([]);
});
test("Bad news keeps cached articles and recovers immediately on reconnect", async ({ page }) => {
  let broken = true;
  const recovered = structuredClone(news); recovered.notices[0].title = "Ενημέρωση για τα τέλη κυκλοφορίας μετά την επανασύνδεση";
  recovered.sources = recovered.sources.map((source) => ({ ...source, status: "ok", checkedAt: source.attemptedAt, items: Math.max(1, source.items) }));
  recovered.checkedAt = recovered.sources.find((source) => source.id === "aade").checkedAt;
  await page.route("**/news.json", (route) => route.fulfill({ json: broken ? { schema: "invalid" } : recovered }));
  await page.goto(SITE);
  await expect(page.locator("main > section [role=status]")).toBeVisible();
  await expect(page.locator("main > section").getByRole("link")).toContainText(news.notices[0].title);
  broken = false;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.locator("main > section [role=status]")).toHaveCount(0);
  await expect(page.locator("main > section").getByRole("link")).toContainText(recovered.notices[0].title);
});

test("Rejecting analytics is honored for the tab when storage is blocked", async ({ page }) => {
  const outgoing = [];
  page.on("request", (r) => { if (/goatcounter\.com|gc\.zgo\.at/.test(r.url())) outgoing.push(r.url()); });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
  });
  await page.route(`http://127.0.0.1:5051${SITE}`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(<meta name="goatcounter" content=")[^"]*(">)/, "$1eni$2");
    await route.fulfill({ response, body });
  });
  await page.goto(SITE);
  const banner = page.getByRole("region", { name: "Να μετράμε ανώνυμα την επίσκεψή σας;", exact: true });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Όχι", exact: true }).click();
  await expect(banner).toBeHidden();
  expect(outgoing).toEqual([]);
});
