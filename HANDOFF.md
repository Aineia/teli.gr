# Current handoff: Teli

Updated: 16 December 2026. Scope: dual Cloudflare Pages and GitHub Pages deployment.

## Working-tree baseline

`main` is based on `e350231` after the Cloudflare build-pipeline change and `a5b6d00` after the latest automated AADE check. The workflow policy change is `e9882d2`; the project-site fix is `fa96ec2`.

## Deployment shape

- Repository: `Aineia/teli.gr`; keep this name. Do not rename it to `aineia.github.io`.
- GitHub Pages project URL: https://aineia.github.io/teli.gr/
- `deploy/settings.json` declares `"basePath": "/teli.gr/"`.
- Vite reads that path and applies it to assets, language routes, guide pages, icons, manifest, SEO fallback and `news.json`.
- The publish workflow derives the page URL from the repository name, validates the settings path, and passes `VITE_BASE_PATH` to the build.

## Latest work

- Added `npm run build:cloudflare`, which runs the full tests/build, fills the Cloudflare address, counter, contact email and CSP, and writes the complete site to `app/dist`.
- Changed Cloudflare Pages project `telikikloforias` to run `npm run build:cloudflare` from `app/` with output `dist`.
- Reconnected the Cloudflare Pages GitHub source and manually deployed `e350231`; Cloudflare and GitHub now serve the same `2026-12-16T16:08:27Z` news snapshot.
- Changed the final source-health job from a red error to a warning when an upstream official source is temporarily unavailable. The site still publishes retained news, keeps source dates/warnings visible and retains the recovery issue.
- Updated both workflow copies and README to document the warning/recovery behavior.
- Replaced root-relative links and fetches with a shared base-path helper.
- Added path validation and correct GitHub Pages URL calculation to both workflow copies.
- Made the web manifest relative and corrected project-site notification defaults.
- Updated browser tests to enter through `/teli.gr/` and corrected dialog autofocus so Escape works after reopening.
- Hardened reconnect collection so an online event cannot be swallowed while a failed request is clearing.
- Stabilised the browser harness at four local workers and made recovery fixtures independent of current source-health state.
- Updated README and PROJECT-START for the `Aineia/teli.gr` project site.
- Rewrote README as a human-facing project page, modelled on Specter's short product-led structure, with a preview image, user benefits, languages, privacy, local setup, checks, project map and feedback.
- Added a custom portfolio-source notice: the repository stays public for recruiter review, but it is not open source and does not grant reuse, redistribution or commercial rights.

## Verification

- Local `VITE_BASE_PATH=/ VITE_SITE_URL=https://telikikloforias.pages.dev npm run build:cloudflare`: passed and produced root-relative assets, Cloudflare canonical, CSP, contact, counter and current `news.json`.
- Cloudflare deployment `fd3601aa-9384-4422-83dc-1ccdbb8afd75`: built with `npm run build:cloudflare` and published successfully.
- Cloudflare Pages live value: `https://telikikloforias.pages.dev/news.json` matches GitHub Pages at `2026-12-16T16:08:27Z`.
- `npm test`: passed all calculator, translation, collection-failure and helper checks.
- Simulated `REFRESH_FAILED=true`: the source-health shell block exits 0 and emits a warning summary.
- Latest scheduled run 49754672350 on 16 December: all four sources healthy, issue #13 closed, workflow passed.
- Push run 49841271308 on `e9882d2`: all four sources healthy, browser checks passed, Pages deployed and workflow completed successfully.
- `npm run build:site`: passed calculator, translation, source-collection, backend-helper and production build checks.
- `npm run test:browser`: 13/13 passed twice through `/teli.gr/`, including five 360 px language layouts.
- Filled deploy artifact: canonical URLs, sitemap, robots, CSP, assets and `news.json` all use `https://aineia.github.io/teli.gr/`.
- Live checks: `/`, `/en/`, `/news.json` and the main JS asset return HTTP 200.
- README preview image and all five language/guide links were checked; every published URL returns HTTP 200.
- License intent now matches the owner's goal: public code review without permission to publish or reuse a potentially outdated tax service.
- Push run 48978876730 on `fa96ec2`: build, browser checks, Pages deploy and source health all passed.
- Push run 48979586790 on `36bd978`: address validation, unit/source tests, production build, browser checks, Pages deploy and source health all passed.
- Manual run 48979075224 briefly hit a Finance Ministry feed challenge; the later successful push run cleared it.

## Next step

Push the next normal commit and confirm it creates a Cloudflare deployment with trigger `github:push`. If Cloudflare still does not receive GitHub webhooks, add a Pages Deploy Hook and call it from the `Publish site` workflow after the production deployment.

## Constraints

- Never upload stale `app/src/content/aade-data.ts` or `app/scripts/aade-state.json` over the live scheduled collector.
- Keep generated news ownership with GitHub Actions.
