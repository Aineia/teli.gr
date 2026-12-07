import * as React from "react";
import { ArrowUpRight, ExternalLink, ShieldCheck } from "lucide-react";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { newsUrl } from "@/lib/news-data";

const KEY = "teli.news.skip-confirmation";
const readPreference = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
type Destination = { url: string; title: string };
type Navigation = {
  skip: boolean;
  setSkip: (value: boolean) => void;
  request: (destination: Destination, returnFocus: HTMLElement) => void;
};
const Context = React.createContext<Navigation | null>(null);
const useNewsNavigation = () => {
  const value = React.useContext(Context);
  if (!value) throw new Error("News links require NewsNavigationProvider");
  return value;
};

export function NewsNavigationProvider({ children }: { children: React.ReactNode }) {
  const t = useT();
  const [skip, setPreference] = React.useState(readPreference);
  const [pending, setPending] = React.useState<Destination | null>(null);
  const [remember, setRemember] = React.useState(false);
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const stay = React.useRef<HTMLButtonElement>(null);
  const setSkip = React.useCallback((value: boolean) => {
    setPreference(value);
    try { if (value) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* session choice still works */ }
  }, []);
  React.useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === KEY || event.key === null) setPreference(readPreference()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
  const request = (destination: Destination, target: HTMLElement) => {
    if (!newsUrl(destination.url)) return;
    if (skip) { open(destination.url); return; }
    returnFocus.current = target;
    setRemember(false);
    setPending(destination);
  };
  const value = { skip, setSkip, request };
  return (
    <Context.Provider value={value}>
      {children}
      <Dialog open={!!pending} onOpenChange={(open) => { if (!open) setPending(null); }}>
        <DialogContent closeLabel={t.news.close} className="max-w-md gap-5 [&>button:last-child]:size-11"
          onOpenAutoFocus={(event) => { event.preventDefault(); stay.current?.focus(); }}
          onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus.current?.isConnected && returnFocus.current.focus(); }}>
          <div className="grid size-12 place-items-center rounded-xl border bg-secondary"><ExternalLink className="size-6" aria-hidden="true" /></div>
          <div className="grid gap-2">
            <DialogTitle>{t.news.leaveTitle}</DialogTitle>
            <DialogDescription>{t.news.leaveBody}</DialogDescription>
          </div>
          {pending && <div className="grid min-w-0 gap-2 rounded-xl border bg-secondary/50 p-4">
            <span className="flex items-center gap-2 text-sm font-semibold"><ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />{new URL(pending.url).hostname.replace(/^www\./, "")}</span>
            <p className="break-words text-sm text-muted-foreground" lang="el">{pending.title}</p>
          </div>}
          <div className="flex flex-col-reverse gap-3 sm:grid sm:grid-cols-2">
            <Button ref={stay} type="button" variant="outline" onClick={() => setPending(null)}>{t.news.stay}</Button>
            <Button type="button" onClick={() => {
              if (!pending) return;
              if (remember) setSkip(true);
              open(pending.url);
              setPending(null);
            }}>{t.news.continue}<ArrowUpRight aria-hidden="true" /></Button>
          </div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-1 py-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[hsl(var(--primary))]" />
            <span>{t.news.dontAsk}</span>
          </label>
        </DialogContent>
      </Dialog>
    </Context.Provider>
  );
}

export function NewsLink({ href, title, children, onNavigate, restoreFocus, ...props }: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "title" | "onClick" | "onAuxClick"> & {
  href: string; title: string; onNavigate?: (confirming: boolean) => void; restoreFocus?: React.RefObject<HTMLElement>;
}) {
  const { skip, request } = useNewsNavigation();
  if (!newsUrl(href)) return <span className={props.className}>{children}</span>;
  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.type === "auxclick" && event.button !== 1) return;
    event.preventDefault();
    onNavigate?.(!skip);
    request({ url: href, title }, restoreFocus?.current || event.currentTarget);
  };
  return <a {...props} href={href} target="_blank" rel="noopener noreferrer" onClick={navigate} onAuxClick={navigate}>{children}</a>;
}

export function NewsLinkPreference() {
  const t = useT();
  const { skip, setSkip } = useNewsNavigation();
  const id = React.useId();
  return <div className="grid gap-1 border-t pt-3">
    <div className="flex min-h-11 items-center gap-3">
      <ShieldCheck className="size-5 shrink-0 text-brand" aria-hidden="true" />
      <label htmlFor={id} className="flex-1 cursor-pointer text-sm font-semibold">{t.news.askPreference}</label>
      <Switch id={id} checked={!skip} onCheckedChange={(checked) => setSkip(!checked)} />
    </div>
    <p className="text-sm text-muted-foreground">{t.news.preferenceHelp}</p>
  </div>;
}
