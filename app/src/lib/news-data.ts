import sources from "../content/news-sources.json" with { type: "json" };

export type NewsNotice = { date: string; title: string; url?: string; source?: string; sourceId?: string };
export type NewsSource = { id: string; label: string; url: string; status: "ok" | "error"; checkedAt: string | null; attemptedAt: string; items: number };
export type NewsData = { schema?: 2; checkedAt: string; notices: NewsNotice[]; attemptedAt?: string; sources?: NewsSource[] };
const calendarDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const timestamp = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(s) && calendarDay(s.slice(0, 10)) && Number.isFinite(Date.parse(s));
const hosts = new Set([...sources.flatMap((s) => s.hosts), "www.larissanet.gr", "www.financialreport.gr"]);
export function newsUrl(value: unknown): value is string {
  try { const u = new URL(String(value)); return u.protocol === "https:" && !u.username && !u.password && hosts.has(u.hostname); } catch { return false; }
}
export function parseNews(raw: unknown): NewsData | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as NewsData;
  if (d.schema !== 2 || !timestamp(d.checkedAt) || !timestamp(d.attemptedAt) || !Array.isArray(d.notices) || d.notices.length > 40 || !Array.isArray(d.sources) || d.sources.length !== sources.length) return null;
  if (Date.parse(d.attemptedAt) > Date.now() + 300000 || Date.parse(d.checkedAt) > Date.parse(d.attemptedAt)) return null;
  const ids = new Set();
  for (const s of d.sources) {
    const config = sources.find((c) => c.id === s?.id);
    if (!config || ids.has(s.id) || s.url !== config.url || !["ok", "error"].includes(s.status) || !timestamp(s.attemptedAt) || s.attemptedAt !== d.attemptedAt || (s.checkedAt !== null && (!timestamp(s.checkedAt) || Date.parse(s.checkedAt) > Date.parse(s.attemptedAt))) || !Number.isInteger(s.items) || s.items < 0 || s.items > 1000 || (s.status === "ok" && (!s.items || s.checkedAt !== s.attemptedAt))) return null;
    ids.add(s.id);
  }
  if (d.sources.find((s) => s.id === "aade")?.checkedAt !== d.checkedAt) return null;
  const publishedBy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d.attemptedAt));
  if (d.notices.some((n) => !n || typeof n.title !== "string" || !n.title.trim() || n.title.length > 300 || !calendarDay(n.date) || n.date > publishedBy || !newsUrl(n.url) || (n.sourceId && !sources.some((s) => s.id === n.sourceId && s.hosts.includes(new URL(n.url!).hostname))))) return null;
  if (new Set(d.notices.map((n) => n.url)).size !== d.notices.length) return null;
  return {
    schema: 2, checkedAt: d.checkedAt, attemptedAt: d.attemptedAt,
    sources: d.sources.map((s) => ({ ...s, label: sources.find((c) => c.id === s.id)!.label })),
    notices: d.notices.map((n) => ({ date: n.date, title: n.title, url: n.url, source: new URL(n.url!).hostname.replace(/^www\./, ""), ...(n.sourceId ? { sourceId: n.sourceId } : {}) })),
  };
}
export function staleNews(data: { checkedAt: string; newsSources?: NewsSource[]; newsUnavailable?: boolean }, now = Date.now()) {
  return !!data.newsUnavailable || !data.newsSources?.length || data.newsSources.some((s) => s.status !== "ok" || !s.checkedAt || now - Date.parse(s.checkedAt) > 36 * 3600000);
}
