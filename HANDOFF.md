# Current handoff: Teli

Updated: 16 December 2026. Scope: single-host Cloudflare architecture and first-paint loading.

## Architecture

- GitHub is the source of truth and automation worker.
- GitHub Actions runs every six hours: tests, official-source review, data commit, full build validation and Cloudflare trigger.
- Cloudflare Pages is the only public host: https://telikikloforias.pages.dev/
- Cloudflare builds `app/` with `npm run build:cloudflare` and output `dist`.
- `CLOUDFLARE_PAGES_DEPLOY_HOOK` remains the only hosted deployment secret. One POST triggers Cloudflare after a successful build.
- GitHub Pages is retired from the deployment path and is no longer updated.

## Latest work

- Removed GitHub Pages permissions, address calculation, artifact upload and deployment from both workflow copies.
- Simplified the workflow to `build`, `cloudflare-pages` and `source-health`.
- Changed `deploy/settings.json` to the Cloudflare domain and root base path; browser tests now run at `/`.
- Removed generated `deploy/site/` from Git and ignored it. `robots.txt` and `sitemap.xml` now live in `app/public/`.
- Added an inline first-paint loader in generated HTML. The large SEO fallback is hidden until React mounts; JavaScript-disabled browsers still receive the static fallback through `<noscript>`.
- Updated all five privacy policies from GitHub Pages to Cloudflare Pages and Cloudflare's privacy statement.

## Verification

- `npm test`: all calculator, translation, source-collection, failure and helper checks passed.
- `npm run build:cloudflare`: passed; produced root assets, Cloudflare canonical, CSP, counter, contact, current news, robots and sitemap.
- Delayed-JavaScript test with 1.5-second asset delay: fallback stayed `display:none`, compact boot loader stayed visible, and both became ready/hidden once React rendered.
- `npm run test:browser`: 13/13 passed through `/`, including all five 360 px languages.
- Cloudflare Pages live value matched GitHub at `2026-12-16T16:20:40Z` before the single-host cleanup.

## Next step

Push the Cloudflare-only workflow and verify one green `Publish site` run triggers a new Cloudflare production deployment without any GitHub Pages job.

## Constraints

- Never re-add generated `deploy/site` to Git.
- Never upload stale `aade-data.ts` or `aade-state.json` over the scheduled collector.
- Keep the deploy hook in GitHub Actions secrets; never paste it into source or docs.
