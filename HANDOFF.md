# Current handoff: Teli

Updated: 16 December 2026. Scope: single-host Cloudflare architecture and first-paint loading.

## Architecture

- GitHub is the source of truth and automation worker.
- GitHub Actions runs every six hours: tests, official-source review, data commit, full build validation and Cloudflare trigger.
- Cloudflare Pages is the only public host: https://telikikloforias.pages.dev/
- Cloudflare builds `app/` with `npm run build:cloudflare` and output `dist`.
- `CLOUDFLARE_PAGES_DEPLOY_HOOK` remains the only hosted deployment secret. One POST triggers Cloudflare after a successful build.
- GitHub Pages is retired, no longer updated and was disabled in repository settings on 16 December 2026.

Current `main` is `e0c4b35` after the latest automated AADE check. The Cloudflare-only architecture is `76719f1`; the source-warning cleanup is `934cd7f`.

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
- Push run `49846972798`: `build`, `source-health` and `cloudflare-pages` all passed; no GitHub Pages job remains.
- Cloudflare deployment `688b0590-b4df-4140-b32e-a80b6c0bdc8a` was triggered automatically by the deploy hook from the workflow's newest AADE commit and succeeded.
- Live Cloudflare delayed-JavaScript check confirmed the new loader, then the rendered app, with no raw fallback flash.
- After disabling GitHub Pages, `https://aineia.github.io/teli.gr/` returns HTTP 404 while `https://telikikloforias.pages.dev/` returns HTTP 200.

## Next step

No implementation work remains. Scheduled source review, tests, data commits and Cloudflare production builds now run as one pipeline.

## Constraints

- Never re-add generated `deploy/site` to Git.
- Never upload stale `aade-data.ts` or `aade-state.json` over the scheduled collector.
- Keep the deploy hook in GitHub Actions secrets; never paste it into source or docs.
