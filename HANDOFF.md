# Current handoff: Teli

Updated: 12 December 2026. Scope: GitHub Pages deployment, project-site paths and public project presentation.

## Working-tree baseline

The project-site fix is `fa96ec2`. The reconnect/dialog hardening is `36bd978`. The latest automated AADE revision before this handoff is `f6eee13`. The generated deploy copy and this handoff are a documentation/output follow-up.

## Deployment shape

- Repository: `Aineia/teli.gr`; keep this name. Do not rename it to `aineia.github.io`.
- GitHub Pages project URL: https://aineia.github.io/teli.gr/
- `deploy/settings.json` declares `"basePath": "/teli.gr/"`.
- Vite reads that path and applies it to assets, language routes, guide pages, icons, manifest, SEO fallback and `news.json`.
- The publish workflow derives the page URL from the repository name, validates the settings path, and passes `VITE_BASE_PATH` to the build.

## Latest work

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

No path or build work remains. Keep the repository name. Monitor the Finance Ministry feed; a successful retry should clear the source-health warning and issue.

## Constraints

- Never upload stale `app/src/content/aade-data.ts` or `app/scripts/aade-state.json` over the live scheduled collector.
- Keep generated news ownership with GitHub Actions.
