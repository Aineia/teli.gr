import * as React from "react";
import { ShieldCheck } from "lucide-react";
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
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const proceed = React.useRef<HTMLButtonElement>(null);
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
    setPending(destination);
  };
  const go = (remember: boolean) => {
    if (!pending) return;
    if (remember) setSkip(true);
    open(pending.url);
    setPending(null);
  };
  const value = { skip, setSkip, request };
  return (
    <Context.Provider value={value}>
      {children}
      <Dialog open={!!pending} onOpenChange={(open) => { if (!open) setPending(null); }}>
        <DialogContent closeLabel={t.news.close} className="max-w-sm gap-4 [&>button:last-child]:size-11"
          onOpenAutoFocus={(event) => { event.preventDefault(); proceed.current?.focus(); }}
          onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus.current?.isConnected && returnFocus.current.focus(); }}>
          <DialogTitle className="break-words">{t.news.leaveTitle(pending ? new URL(pending.url).hostname.replace(/^www\./, "") : "")}</DialogTitle>
          <DialogDescription className="sr-only">{t.news.leaveBody}</DialogDescription>
          <div className="grid gap-2">
            <Button ref={proceed} type="button" onClick={() => go(false)}>{t.news.continue}</Button>
            <Button type="button" variant="ghost" className="h-auto min-h-11 whitespace-normal px-2 py-2 text-sm text-muted-foreground" onClick={() => go(true)}>{t.news.continueRemember}</Button>
          </div>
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
