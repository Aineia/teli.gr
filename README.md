# Τέλη Κυκλοφορίας 2027

A free road-tax calculator for Greece, in Greek, English, Albanian, Chinese and Russian, plus five Greek guide pages.

**Live:** https://teli-gr.github.io

## Where everything lives
- **Website:** GitHub Pages, organisation `teli-gr`, repository `teli-gr.github.io`. **GitHub holds the master copy.** This folder is a backup.
- **Visitor counter:** https://eni.goatcounter.com (code `eni`). Only visitors who tap «Ναι» on the card at the bottom are counted. Smart-alerts votes are counted for everyone who votes.
- **Settings:** `deploy/settings.json` (domain, GoatCounter code, contact email). Change them on github.com: open the file, click the pencil, edit, then **Commit changes**.
- **Contact email on the site:** hi@eneapapa.com
- **Automatic vehicle news:** GitHub Actions checks every six hours (00:17, 06:17, 12:17 and 18:17 UTC; starts may be delayed by GitHub).
  - Official sources: AADE; the Finance Ministry; the Transport Ministry; the Digital Governance Ministry.
  - Topics: road tax/myCAR, immobilisation, plates, transfers, insurance and KTEO checks, motorcycle licensing, EV programmes and road-code changes. Crime reports, procurement and freight/public-transport-only items are filtered out.
  - Successful sources update independently. Each source shows its own last complete check and whether a retry is needed.
  - A partial or failed check keeps the last successful data, deploys available news, then marks the workflow failed. One operational issue tracks source failures and closes automatically on recovery.
  - The page reads same-origin `/news.json` on opening, every 15 minutes while visible, and on returning to the tab. No third-party news scripts run in the visitor's browser.
  - This is a news collector, **not an automatic legal interpretation service**. It does not infer a new payment deadline or rewrite rates from headlines. Those values remain in `app/src/lib/gov.ts`; new official announcements can require a reviewed rules update.
  - The former TaxHeaven fingerprint was removed: a subscription page must never count as a successful law check.

## Runtime resilience

- Use Node.js 22.12 or newer. The dependency lock pins the tested build tools.
- Saved calculator data is validated before use. Corrupt records cannot crash the page; valid vehicles and preferences are retained, and restored vehicles stay bounded to six.
- If storage is blocked, consent choices still work for the open tab. Rejecting analytics dismisses the banner and sends no analytics; the next visit can ask again.
- Source requests retry invalid HTTP 200 pages as well as network failures. Off-source/insecure redirects and oversized responses fail validation; unsuccessful checks retain previous news and dates.
- Public news snapshots reject duplicate URLs, impossible/future dates and inconsistent check timestamps. Reconnecting to the network triggers a refresh without waiting for the next polling interval.
- Browser tests cover source navigation, remembered choices, every mobile language, corrupt saved data, blocked storage and news recovery. These checks run automatically before publishing code changes.

## Reading news

- The latest headline opens its original publisher. **View all news** opens a keyboard-accessible popover with dated article rows, publisher domains, hover/focus feedback and a bounded scrolling list. On phones, the deadline and countdown sit together above a separate news section.
- News links show the destination before opening a new tab; the calculation stays in the original tab. Closing the confirmation or pressing Escape keeps the visitor on the calculator.
- The compact confirmation has two actions: **Continue** opens once; **Continue & don’t ask again** opens and saves the preference in one click. It applies to news links in this browser, including the news accordion. **Privacy → Ask before opening news links** restores confirmation; erasing local data clears the choice too. This preference is not sent to any server.
- Interface checks: `cd app`, `npx playwright install chromium` once, then `npm run build:site && npm run test:browser`. Pull requests and pushes run these browser checks in CI; scheduled news collection keeps the existing lightweight checks.

## Automatic updates and their limits
- `app/src/content/news-sources.json` is the source registry. URLs are restricted to each official publisher's hosts.
- AADE's latest three listing pages and the configured ministry RSS pages are checked with bounded requests, timeouts and retries. The first run imports matching recent items; edited items are re-evaluated. Duplicate URLs are merged; items older than 180 days expire; at most 40 are displayed.
- This is bounded collection, not an exhaustive government archive. Announcements outside those pages or without matching title/summary terms can be missed. PDF bodies are not interpreted.
- The countdown refreshes every minute and on returning to the tab. Tax year, deadline and fine stages roll forward together; the static guides and SEO use the same year at build time.
- The freshness stamp explicitly refers to **AADE news**, not verification of the calculator's tax tables. Source failures or checks older than 36 hours produce a visible warning.
- EV funding amounts and availability are linked to the official programme instead of presenting a saved amount as current. Personal push/email reminders remain a proposed feature, not an enabled service.
- `npm test` covers calculation/translation checks, source parsers, filtering, edited news, partial/total failure, snapshot validation and backend helpers. `npm run build:site` runs these checks before building.

## Dates to remember
- **10 Dec 2026:** decide on smart alerts using the GoatCounter votes (`alerts_interest-yes-…` / `alerts_interest-no-…`).
  - Many yes: build them (`app/SETUP.md`).
  - Few: remove the card.
- **1 Nov 2027:** the site switches to 2028 by itself. Check the rates and the deadline then.

## Changing the site later (github.com only)
1. Make the change in a **copy** of the `app` folder (or ask Claude to do it).
2. In that copy, **delete** `app/src/content/aade-data.ts` and `app/scripts/aade-state.json`. GitHub's automatic check keeps these two up to date, and uploading them would overwrite its newer copies.
3. github.com → repository → **Add file → Upload files** → drag the `app` folder → **Commit changes**.
4. In the **Actions** tab, wait for the green tick (about 2 minutes). Check the result in a private browser window.

## When you buy a domain
1. In `deploy/settings.json`, write the domain without https or www, e.g. `"domain": "teli.gr"`, then commit.
2. GitHub → repository → **Settings → Pages → Custom domain** → `teli.gr` → **Save**.
3. In your domain seller's DNS settings, add:
   - four **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - one **CNAME** record for `www` → `teli-gr.github.io`
4. Wait up to 24 hours, then tick **Enforce HTTPS** in Settings → Pages.
5. Google Search Console → **Add property → Domain** → add the TXT record it gives you → **Verify** → add `sitemap.xml`.

## Still to do
- Switch off the old Firebase copy: run `firebase hosting:disable --project teli-a7061` in Terminal and type `y`.

## Privacy (GDPR) in short
- Nothing is counted before «Ναι».
- «Ναι» and «Όχι» look exactly the same. ✕ means "not now" and counts nothing.
- The choice expires after 12 months, and the site asks again.
- Browsers that send "Do Not Track" or "Global Privacy Control" are never asked and never counted.
- «Απόρρητο» names you as the person responsible and explains:
  - GitHub hosting, which logs visitor IPs for security;
  - GoatCounter (EU servers, no cookies);
  - what's stored on the visitor's device;
  - visitors' rights.
- Visitors can delete everything the site saved on their device from «Απόρρητο».

## What's in this folder
- **`app/`:** the source code (React + Vite + Tailwind).
  - Texts for each language: `app/src/i18n/`.
  - Tax rates: `app/src/lib/gov.ts`. Change them only after checking the law.
  - News and the date of the last check: `app/src/content/aade-data.ts`.
  - The AADE check itself: `app/scripts/check-aade.mjs`.
- **`deploy/`:** `settings.json`, the built site (`site/`) and `fill.mjs`, which fills in the address, counter and email.
  - `deploy/README.md` explains every GoatCounter event (what `pay_click`, `result_shown`… mean) and the Firebase way to publish.
- **`github-workflow.yml`:** a copy of `.github/workflows/publish.yml` on GitHub (publishing plus official-source collection).
- **`app/SETUP.md`:** smart alerts (Phase 2). Off; it needs Firebase's paid Blaze plan.
- **To try the site on a computer:** in the `app` folder run `npm ci` once, then `npm run build:site`.
