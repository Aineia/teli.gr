// Rebuilds ../deploy/site from the source code. Works on Windows, Mac and Linux.
//   In the app folder:  npm ci   (first time only)   then   npm run build:site
// robots.txt and sitemap.xml live in app/public and are copied into every build.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(APP, "..", "deploy", "site");
const node = (args, env = {}) => {
  const r = spawnSync(process.execPath, args, { cwd: APP, stdio: "inherit", env: { ...process.env, ...env } });
  if (r.status !== 0) { console.error("\nStopped: see the message above."); process.exit(1); }
};

if (!existsSync(join(APP, "node_modules", "vite"))) { console.error("Run  npm ci  in the app folder first."); process.exit(1); }
node([join("scripts", "test.mjs")]);
// Placeholders are filled in by the deploy tool at upload time (site address, visitor counter, contact email).
delete process.env.VITE_TARGET; // "artifact" would build the single-file Claude page instead
node([join("node_modules", "vite", "bin", "vite.js"), "build"], {
  VITE_SITE_URL: "https://teli.placeholder.invalid", VITE_GOATCOUNTER: "__GC_CODE__", VITE_GSC: "__GSC_CODE__", VITE_CONTACT: "__CONTACT__",
});

rmSync(SITE, { recursive: true, force: true });
cpSync(join(APP, "dist"), SITE, { recursive: true });
rmSync(join(SITE, "firebase-messaging-sw.js"), { force: true }); // push alerts are off in the free version
console.log(`\nDone: ${SITE} is up to date.`);
