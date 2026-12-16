// Cloudflare Pages build entry point.
// Produces a complete, filled site in app/dist so Pages can use output directory "dist".
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEPLOY = join(APP, "..", "deploy");
const PUBLIC = join(DEPLOY, "public");
const DIST = join(APP, "dist");
const address = (process.env.SITE_ADDRESS || process.env.VITE_SITE_URL || "https://telikikloforias.pages.dev").replace(/\/+$/, "");

if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(address)) {
  console.error(`Cloudflare site address is invalid: ${address}`);
  process.exit(1);
}

function run(script, env = {}) {
  const result = spawnSync(process.execPath, [script], {
    cwd: APP,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(join("scripts", "build-site.mjs"));
run(join(DEPLOY, "fill.mjs"), { SITE_ADDRESS: address, META_CSP: "1" });

if (!existsSync(join(PUBLIC, "index.html"))) {
  console.error("Cloudflare build stopped: deploy/public was not created.");
  process.exit(1);
}

rmSync(DIST, { recursive: true, force: true });
cpSync(PUBLIC, DIST, { recursive: true });
console.log(`\nDone: Cloudflare Pages can upload app/dist for ${address}.`);
