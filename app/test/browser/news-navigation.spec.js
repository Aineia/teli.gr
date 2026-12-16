import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const SITE = "/";
const source = readFileSync(new URL("../../src/content/aade-data.ts", import.meta.url), "utf8");
const snapshot = JSON.parse(source.slice(source.indexOf("= {") + 2, source.lastIndexOf("}") + 1));
const sorted = [...snapshot.notices].sort((a, b) => b.date.localeCompare(a.date));
const latest = sorted[0];
const preference = "teli.news.skip-confirmation";
const viewAll = (page) => page.getByRole("button", { name: "Όλες οι ειδήσεις", exact: true });
const headline = (page) => page.locator("main > section").getByRole("link", { name: latest.title });
const confirm = (page) => page.getByRole("dialog").filter({ has: page.getByRole("button", { name: "Συνέχεια και να μη με ρωτάτε ξανά", exact: true }) });
const list = (page) => page.getByRole("dialog", { name: "Νέα για οχήματα και τέλη", exact: true });

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem("teli.lang", "el");
    localStorage.setItem("teli.consent", "denied");
    localStorage.setItem("teli.consent.at", String(Date.now()));
  });
  // Validate real new-tab navigation without requesting government sites during UI tests.
  await context.route(/^https:\/\//, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Source article</title><h1>Source article</h1>" }));
});

test("headline has a real source URL; cancel/Escape stay and preserve calculator answers", async ({ page, context }) => {
  await page.goto(SITE);
  await page.getByRole("radio", { name: "Αυτοκίνητο", exact: true }).click();
  await page.locator("#year").fill("2021");
  await page.getByRole("radio", { name: "Βενζίνη, πετρέλαιο ή υγραέριο Τα περισσότερα οχήματα", exact: true }).click();
  await page.locator("#co2").fill("130");
  await expect(headline(page)).toHaveAttribute("href", latest.url);
  await headline(page).click();
  await expect(confirm(page)).toBeVisible();
  await expect(confirm(page)).toContainText(new URL(latest.url).hostname.replace(/^www\./, ""));
  await expect(confirm(page).getByRole("button", { name: "Συνέχεια", exact: true })).toBeFocused();
  await confirm(page).getByRole("button", { name: "Κλείσιμο", exact: true }).click();
  await expect(confirm(page)).toBeHidden();
  await expect(headline(page)).toBeFocused();
  expect(context.pages()).toHaveLength(1);
  expect(await page.evaluate((key) => localStorage.getItem(key), preference)).toBeNull();
  await expect(page.locator("#co2")).toHaveValue("130");
  await headline(page).click({ modifiers: ["ControlOrMeta"] });
  await expect(confirm(page)).toBeVisible();
  await expect(confirm(page).getByRole("button", { name: "Συνέχεια", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirm(page)).toBeHidden();
  await expect(headline(page)).toBeFocused();
});

test("news list has hover/focus feedback, closes for confirmation and restores focus on cancel", async ({ page }) => {
  await page.goto(SITE);
  await viewAll(page).click();
  await expect(list(page).getByRole("link")).toHaveCount(sorted.length);
  const row = list(page).getByRole("link").first();
  const before = await row.evaluate((a) => getComputedStyle(a).backgroundColor);
  await row.hover();
  await expect.poll(() => row.evaluate((a) => getComputedStyle(a).backgroundColor)).not.toBe(before);
  await page.keyboard.press("Tab");
  await expect(row).toBeFocused();
  await row.press("Enter");
  await expect(list(page)).toBeHidden();
  await expect(confirm(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(confirm(page)).toBeHidden();
  await expect(viewAll(page)).toBeFocused();
  await viewAll(page).click();
  await expect(list(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list(page)).toBeHidden();
  await expect(viewAll(page)).toBeFocused();
});

test("Continue opens the exact source with no opener; remembered choice persists and can be restored", async ({ page, context }) => {
  await page.goto(SITE);
  await headline(page).click();
  const opened = context.waitForEvent("page");
  await confirm(page).getByRole("button", { name: "Συνέχεια και να μη με ρωτάτε ξανά", exact: true }).click();
  const article = await opened;
  await article.waitForLoadState();
  expect(article.url()).toBe(latest.url);
  expect(await article.evaluate(() => window.opener)).toBeNull();
  await article.close();
  await expect(confirm(page)).toBeHidden();
  expect(await page.evaluate((key) => localStorage.getItem(key), preference)).toBe("1");
  await page.reload();
  const second = context.waitForEvent("page");
  await viewAll(page).click();
  await list(page).getByRole("link").first().click();
  const direct = await second;
  await direct.waitForLoadState();
  expect(direct.url()).toBe(latest.url);
  await direct.close();
  await expect(confirm(page)).toBeHidden();
  await page.getByRole("button", { name: "Απόρρητο", exact: true }).click();
  await page.getByRole("switch", { name: "Επιβεβαίωση πριν ανοίξει μια είδηση", exact: true }).check();
  await page.getByRole("dialog").getByRole("button", { name: "Κλείσιμο", exact: true }).click();
  await headline(page).click();
  await expect(confirm(page)).toBeVisible();
});

test("Continue without remembering asks again; middle-click also requires confirmation", async ({ page, context }) => {
  await page.goto(SITE);
  await headline(page).click({ button: "middle" });
  await expect(confirm(page)).toBeVisible();
  const opened = context.waitForEvent("page");
  await confirm(page).getByRole("button", { name: "Συνέχεια", exact: true }).click();
  const article = await opened;
  await article.close();
  expect(await page.evaluate((key) => localStorage.getItem(key), preference)).toBeNull();
  await headline(page).click();
  await expect(confirm(page)).toBeVisible();
});

const languages = [
  ["/", "Όλες οι ειδήσεις", "Νέα για οχήματα και τέλη", (site) => `Μετάβαση στο ${site};`],
  ["/en/", "View all news", "Vehicle and road-tax news", (site) => `Open ${site}?`],
  ["/sq/", "Të gjitha lajmet", "Lajme për mjetet dhe taksat", (site) => `Të hapet ${site}?`],
  ["/zh/", "查看全部新闻", "车辆与道路税新闻", (site) => `打开 ${site}？`],
  ["/ru/", "Все новости", "Новости о транспорте и налоге", (site) => `Открыть ${site}?`],
];
for (const [url, viewLabel, listLabel, confirmationLabel] of languages) {
  test(`360px ${url}: readable header, bounded scrolling list and usable confirmation`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(url === "/" ? SITE : `${SITE}${url.slice(1)}`);
    const newsLink = page.locator("main > section").getByRole("link");
    expect((await newsLink.boundingBox()).width).toBeGreaterThan(250);
    await page.getByRole("button", { name: viewLabel, exact: true }).click();
    const panel = page.getByRole("dialog", { name: listLabel, exact: true });
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(15);
    expect(box.x + box.width).toBeLessThanOrEqual(345);
    await panel.getByRole("link").last().scrollIntoViewIfNeeded();
    const destination = new URL(await panel.getByRole("link").last().getAttribute("href")).hostname.replace(/^www\./, "");
    await panel.getByRole("link").last().click();
    const prompt = page.getByRole("dialog", { name: confirmationLabel(destination), exact: true });
    await expect(prompt).toBeVisible();
    await expect(prompt.getByRole("checkbox")).toHaveCount(0);
    await expect(prompt.getByRole("button")).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    const promptBox = await prompt.boundingBox();
    expect(promptBox.x).toBeGreaterThanOrEqual(15);
    expect(promptBox.x + promptBox.width).toBeLessThanOrEqual(345);
  });
}
