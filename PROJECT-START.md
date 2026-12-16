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

GitHub Pages: https://aineia.github.io/teli.gr/. Cloudflare Pages: https://telikikloforias.pages.dev/. Repository Aineia/teli.gr. Keep the repository name `teli.gr`; do not rename it to `aineia.github.io`. GitHub is the source of truth; scheduled Actions maintain news. `deploy/settings.json` declares `/teli.gr/` for GitHub Pages, while Cloudflare Pages sets `VITE_BASE_PATH=/`, `VITE_SITE_URL=https://telikikloforias.pages.dev` and runs `npm run build:cloudflare` from `app/` with output `dist`. The `Publish site` workflow triggers a Cloudflare production rebuild through the hosted `CLOUDFLARE_PAGES_DEPLOY_HOOK` secret after GitHub Pages deploys.

## Current status - 12 December 2026

`main` tracks `Aineia/teli.gr`, the GitHub Pages project site is `https://aineia.github.io/teli.gr/`, and `deploy/settings.json` contains the matching `/teli.gr/` base path. Never upload stale generated AADE state over the live collector.

Private configuration is included in this private bundle; see ../PRIVATE-FILES.txt. Account login sessions are not transferred. Never publish keys. Install dependencies again on the destination. Read ../START-HERE.md for prerequisites.
