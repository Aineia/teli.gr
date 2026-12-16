# Teli

Created and maintained by **[Enea Papa](https://eneapapa.com)**.

Greek road tax, without the headache.

Teli is a free calculator for cars and motorbikes in Greece. Answer a few
questions from the registration certificate and get the amount, deadline and
late-payment stages in plain language.

No account. No ads. Vehicle details stay in your browser.

![Teli road-tax calculator](app/public/og.png)

**[Open Teli](https://telikikloforias.pages.dev/)** | [GitHub Pages mirror](https://aineia.github.io/teli.gr/) | [Greek road-tax guides](https://aineia.github.io/teli.gr/odigos/akinisia/)

## What Teli helps with

- Work out road tax from the first-registration year and either CO2 emissions
  or engine size.
- Add up to six cars or motorbikes and see the household total.
- Compare a current vehicle with a newer one before buying it.
- See the payment deadline and how much late payment adds.
- Understand immobilisation, disability exemptions, electric and hybrid rules,
  ownership changes and the most common confusing cases.
- Read recent road-tax news from official Greek government sources.

Teli is an independent tool, not AADE. The amount on the official myCAR notice
is always the one that applies.

## Five languages

| Language | Page |
| --- | --- |
| Greek | [teli.gr](https://aineia.github.io/teli.gr/) |
| English | [teli.gr/en](https://aineia.github.io/teli.gr/en/) |
| Albanian | [teli.gr/sq](https://aineia.github.io/teli.gr/sq/) |
| Chinese | [teli.gr/zh](https://aineia.github.io/teli.gr/zh/) |
| Russian | [teli.gr/ru](https://aineia.github.io/teli.gr/ru/) |

The same five-language calculator sits alongside five short Greek guides for
the questions people search most often.

## News that stays useful

GitHub Actions checks AADE and three Greek ministries every six hours. Teli
collects only relevant vehicle and road-tax announcements, shows when each
source was last checked, and keeps older news visible if one source fails.
The workflow adds a warning and keeps an operational issue open until that
source recovers; an upstream outage does not hide the published site.

This is a news collector, not an automatic legal interpretation service.
Headlines never change tax rates, deadlines or fine stages by themselves. Those
values live in `app/src/lib/gov.ts` and require a reviewed code change.

## Privacy by default

- Nothing is counted until a visitor explicitly agrees.
- Both consent choices have equal visual weight.
- Do Not Track and Global Privacy Control always mean no counting.
- Vehicle details, saved choices and calculator state stay on the device.
- News links can show their destination before opening in a new tab.
- Visitors can erase everything Teli saved from the privacy notice.

GoatCounter is the only visitor counter. It uses EU servers and no cookies.

## Built to be easy to use

- WCAG 2.1 AA is the accessibility target.
- Controls are at least 44 px high, with clear focus states and keyboard use.
- All five languages are checked at 360 px without sideways scrolling.
- Corrupt or blocked local storage cannot stop the calculator working.
- Reconnecting to the network refreshes news without waiting for the next poll.

## Run Teli locally

You need Node.js 22.12 or newer and npm.

```sh
cd app
npm ci
npm run dev
```

Open the URL printed by Vite.

## Run the checks

```sh
cd app
npm test
npm run build:site
```

`npm test` checks the tax calculations, every translation, news parsing,
collection failures, saved state and backend helpers. `npm run build:site`
runs those checks again and rebuilds `deploy/site`.

Cloudflare Pages runs `npm run build:cloudflare`. That command runs the same
checks and build, fills in the public address, consent counter, contact email
and CSP, then places the complete upload in `app/dist`.

For the real browser checks:

```sh
cd app
npx playwright install chromium
npm run build:site
npm run test:browser
```

The browser suite covers desktop and mobile navigation, all five languages,
news confirmation, corrupt and blocked storage, source failures and reconnect
recovery.

## Where things live

| Path | Contents |
| --- | --- |
| `app/src/App.tsx` | Main calculator page |
| `app/src/components/` | Cards, dialogs, news and shared UI |
| `app/src/i18n/` | Greek, English, Albanian, Chinese and Russian copy |
| `app/src/lib/gov.ts` | Reviewed tax rates and official sources |
| `app/src/content/` | Guides, SEO copy, FAQs and generated news data |
| `app/scripts/` | AADE and ministry collector |
| `deploy/settings.json` | Public domain, project path, GoatCounter code and contact email |
| `.github/workflows/publish.yml` | Tests, browser checks, news collection and Pages deployment |

## How publishing works

The repository is **`Aineia/teli.gr`** and the live GitHub Pages project URL is
**https://aineia.github.io/teli.gr/**.

Keep the repository name `teli.gr`. Its `/teli.gr/` base path is used by Vite,
the manifest, language routes, guides, news requests and generated links.
`deploy/settings.json` contains the same path, and the publish workflow checks
that it matches before building.

A push to `main` runs the `Publish site` workflow, which tests the project,
collects official news, builds the site and deploys GitHub Pages. Scheduled
runs refresh the news every six hours.

Cloudflare Pages builds the same repository with `npm run build:cloudflare`
from `app/`, using `/` as its base path and
`https://telikikloforias.pages.dev` as its public address. After a successful
production deployment, the workflow uses a stored Pages Deploy Hook to trigger
the Cloudflare build.

Never upload the locally generated `app/src/content/aade-data.ts` or
`app/scripts/aade-state.json` over newer files from the scheduled collector.

For a custom domain, set `"domain": "teli.gr"` and `"basePath": "/"` in
`deploy/settings.json`, configure the domain in GitHub Pages and DNS, then let
the publish workflow rebuild the site.

## Source and license

Teli's source is public so recruiters, employers and clients can review the
work. It is **not open source**.

You may view the repository and clone and run it locally for personal,
non-commercial evaluation. The code may not be copied into another project,
redistributed, published as another site or used commercially. See
[`LICENSE`](LICENSE) for the exact terms.

## Feedback

Found a wrong amount, a confusing label or something that breaks on your phone?

[Open a GitHub issue](https://github.com/Aineia/teli.gr/issues/new/choose) or
[email Enea](mailto:hi@eneapapa.com?subject=Teli%20feedback).

Tax amounts follow Greek law 5177/2025, article 55. Please include the official
source when suggesting a rule change.

Created by **Enea Papa** - [eneapapa.com](https://eneapapa.com)
