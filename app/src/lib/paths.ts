const env = ((import.meta as unknown as { env?: Record<string, string> }).env ?? {}) as Record<string, string>;

/* Normalize a Vite base path to one leading and trailing slash. */
export function normalizeBase(value?: string) {
  const clean = String(value || "").trim().replace(/^\/+|\/+$/g, "");
  return clean ? `/${clean}/` : "/";
}

/* Build a site path inside the configured Vite base. */
export function withBase(basePath: string, path = "/") {
  const base = normalizeBase(basePath);
  const rest = String(path).replace(/^\/+/, "");
  return `${base}${rest}`;
}

/* Rebase root-relative URLs inside generated static HTML. */
export function rebaseHtml(html: string, basePath: string) {
  const base = normalizeBase(basePath);
  if (base === "/") return html;
  return html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${base}`);
}

export const BASE_PATH = normalizeBase(env.BASE_URL);
export const appPath = (path = "/") => withBase(BASE_PATH, path);
