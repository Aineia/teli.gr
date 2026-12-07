import { parsePage } from "./news-logic.mjs";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Retry the whole operation, including validation: an HTTP 200 challenge page is not a successful feed.
export async function requestNewsPage(url, source, { fetchImpl = fetch, pause = wait } = {}) {
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetchImpl(url, { headers: { "user-agent": source.userAgent || "Mozilla/5.0 (compatible; teli-kykloforias road-tax checker)", "accept-language": "el" }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const finalUrl = new URL(r.url);
      if (finalUrl.protocol !== "https:" || !source.hosts.includes(finalUrl.hostname)) throw new Error("Redirected outside the official HTTPS source");
      if (Number(r.headers.get("content-length")) > 2_000_000) throw new Error("Response too large");
      let total = 0; const chunks = [];
      for await (const chunk of r.body) {
        total += chunk.length;
        if (total > 2_000_000) throw new Error("Response too large");
        chunks.push(chunk);
      }
      return parsePage(Buffer.concat(chunks).toString("utf8"), source);
    } catch (e) { last = e; if (attempt === 0) await pause(5000); }
  }
  throw last;
}
