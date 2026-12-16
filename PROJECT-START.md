# Teli

Greek road-tax calculator and vehicle news in five languages.

## Read first

Read HANDOFF.md for the latest working state. The transfer status below is a dated snapshot.

AGENTS.md and README.md.

## Run locally

Run these from this project folder, not the workspace root.

```text
cd app
npm ci
npm run dev
```

## Checks

```text
cd app
npm test
npm run build:site
```

## Connections and deployment

Cloudflare Pages is the sole public host: https://telikikloforias.pages.dev/. Repository: Aineia/teli.gr. GitHub is the source of truth and runs the six-hour source review, tests and data commits. Cloudflare Pages sets `VITE_BASE_PATH=/`, `VITE_SITE_URL=https://telikikloforias.pages.dev` and runs `npm run build:cloudflare` from `app/` with output `dist`. The `Publish site` workflow triggers a production rebuild through the hosted `CLOUDFLARE_PAGES_DEPLOY_HOOK` secret. GitHub Pages is retired from the deployment path.

## Current status - 12 December 2026

`main` tracks `Aineia/teli.gr`, `deploy/settings.json` identifies `telikikloforias.pages.dev` at base path `/`, and every successful `Publish site` run triggers Cloudflare Pages. Never upload stale generated AADE state over the live collector.

Private configuration is included in this private bundle; see ../PRIVATE-FILES.txt. Account login sessions are not transferred. Never publish keys. Install dependencies again on the destination. Read ../START-HERE.md for prerequisites.
