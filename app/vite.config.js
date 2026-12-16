import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
import path from "node:path";
import { seoBody, seoHead } from "./src/content/seo.ts";
import { GUIDES, guideHtml } from "./src/content/guides.ts";
import { AADE_DATA } from "./src/content/aade-data.ts";
import { normalizeBase, withBase } from "./src/lib/paths.ts";

function configuredBase(env) {
  if (env.VITE_BASE_PATH) return normalizeBase(env.VITE_BASE_PATH);
  try {
    const settings = JSON.parse(readFileSync(new URL("../deploy/settings.json", import.meta.url), "utf8"));
    return normalizeBase(settings.basePath || "/");
  } catch {
    return normalizeBase("/");
  }
}

const bootStyle = `<style id="teli-boot-style">
html:not(.teli-ready) #root>[data-teli-fallback]{display:none}
#teli-boot{position:fixed;inset:0;z-index:100;display:grid;place-content:center;justify-items:center;gap:18px;background:#f5f7fa;color:#0b1220;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .16s ease,visibility .16s ease}
.teli-boot__plate{display:flex;align-items:stretch;overflow:hidden;border:2px solid #0b1220;border-radius:8px;background:#fff;box-shadow:0 4px 16px rgba(16,24,40,.1)}
.teli-boot__eu{display:flex;align-items:center;padding:0 9px;background:#039;color:#fff;font-size:10px;font-weight:800;letter-spacing:.04em}
.teli-boot__word{padding:11px 18px;font-family:"Roboto Condensed","Arial Narrow",Arial,sans-serif;font-size:22px;font-weight:800;letter-spacing:.04em;text-transform:uppercase}
.teli-boot__bar{width:140px;height:3px;overflow:hidden;border-radius:999px;background:#e3e7ee}
.teli-boot__bar::after{content:"";display:block;width:55%;height:100%;border-radius:inherit;background:#0f6b3a;animation:teli-boot 1s ease-in-out infinite alternate}
html.teli-ready #teli-boot{visibility:hidden;opacity:0;pointer-events:none}
@keyframes teli-boot{from{transform:translateX(-35%)}to{transform:translateX(115%)}}
@media(prefers-reduced-motion:reduce){.teli-boot__bar::after{width:100%;animation:none}}
</style>
<noscript><style>html:not(.teli-ready) #root>[data-teli-fallback]{display:block}#teli-boot{display:none}</style></noscript>`;

const bootMarkup = `<div id="teli-boot" aria-hidden="true">
<div class="teli-boot__plate"><span class="teli-boot__eu">GR</span><strong class="teli-boot__word">Teli</strong></div>
<span class="teli-boot__bar"></span>
</div>`;

/* VITE_TARGET=artifact builds the Claude-hosted page (no manifest, no SEO fallback). Default = public website. */
function seo(env, basePath) {
  return {
    name: "teli-seo",
    transformIndexHtml(html, ctx) {
      if (env.VITE_TARGET === "artifact") return html;
      const lang = (ctx.filename.match(/[\\/](en|sq|zh|ru)[\\/]index\.html$/) || [])[1] || "el";
      const site = (env.VITE_SITE_URL || "").replace(/\/$/, "");
      const clean = (v, re) => (v || "").replace(re, "");
      const metas = [
        `<meta name="goatcounter" content="${clean(env.VITE_GOATCOUNTER, /[^a-z0-9_-]/gi)}">`,
        `<meta name="google-site-verification" content="${clean(env.VITE_GSC, /[^a-z0-9_-]/gi)}">`,
        `<meta name="contact" content="${clean(env.VITE_CONTACT, /[^a-z0-9_@.+-]/gi)}">`,
        `<meta name="ga-id" content="${clean(env.VITE_GA_ID, /[^A-Z0-9-]/g)}">`,
      ].join("\n");
      return html
        .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
        .replace(/<title>[\s\S]*?<\/title>\s*/, "").replace(/<meta name="description"[^>]*>\s*/, "")
        .replace("</head>", `${bootStyle}\n${seoHead(site, lang, basePath)}\n${metas}\n</head>`)
        .replace('<div id="root"></div>', `<div id="root"><div data-teli-fallback>${seoBody(lang, basePath)}</div></div>\n${bootMarkup}`);
    },
  };
}

/* Preload each page's own language file so it downloads in parallel with the app. */
function preloadLang(env, basePath) {
  return {
    name: "teli-preload-lang",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (env.VITE_TARGET === "artifact" || !ctx.bundle) return html;
        const lang = (ctx.filename.match(/[\\/](en|sq|zh|ru)[\\/]index\.html$/) || [])[1] || "el";
        const chunk = Object.values(ctx.bundle).find((c) => c.type === "chunk" && c.name === lang && !c.isEntry);
        return chunk ? html.replace("</head>", `<link rel="modulepreload" crossorigin href="${withBase(basePath, chunk.fileName)}">\n</head>`) : html;
      },
    },
  };
}

/* Greek guide pages (/odigos/<slug>/): plain, fast HTML for the most searched questions. */
function guides(env, basePath) {
  return {
    name: "teli-guides",
    generateBundle() {
      if (env.VITE_TARGET === "artifact") return;
      const site = (env.VITE_SITE_URL || "").replace(/\/$/, "");
      for (const g of GUIDES) this.emitFile({ type: "asset", fileName: `odigos/${g.slug}/index.html`, source: guideHtml(g, site, basePath) });
    },
  };
}

function newsSnapshot(env) {
  return {
    name: "teli-news-snapshot",
    generateBundle() {
      if (env.VITE_TARGET !== "artifact") this.emitFile({ type: "asset", fileName: "news.json", source: JSON.stringify(AADE_DATA) });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const basePath = configuredBase(env);
  return {
    // Cloudflare Pages production site: https://telikikloforias.pages.dev/
    base: basePath,
    plugins: [react(), seo(env, basePath), preloadLang(env, basePath), guides(env, basePath), newsSnapshot(env), ...(env.VITE_TARGET === "artifact" ? [viteSingleFile()] : [])],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
    publicDir: env.VITE_TARGET === "artifact" ? false : "public",
    // Claude page: one self-contained file. Website: normal Vite output.
    build: env.VITE_TARGET === "artifact"
      ? { target: "es2020", assetsInlineLimit: 100000000, cssCodeSplit: false }
      : { target: "es2020", rollupOptions: { input: { el: path.resolve(import.meta.dirname, "index.html"), en: path.resolve(import.meta.dirname, "en/index.html"), sq: path.resolve(import.meta.dirname, "sq/index.html"), zh: path.resolve(import.meta.dirname, "zh/index.html"), ru: path.resolve(import.meta.dirname, "ru/index.html") } } },
  };
});
