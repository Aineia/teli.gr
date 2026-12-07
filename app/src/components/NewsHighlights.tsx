import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { ArrowUpRight, ChevronDown, Newspaper, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsLink } from "@/components/NewsLinks";
import { fmtDate } from "@/components/bits";
import { useI18n } from "@/i18n";
import type { NewsNotice } from "@/lib/news-data";
import { cn } from "@/lib/utils";

export function NewsHighlights({ notices }: { notices: NewsNotice[] }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const confirming = React.useRef(false);
  const titleId = React.useId();
  const sorted = React.useMemo(() => [...notices].sort((a, b) => b.date.localeCompare(a.date)), [notices]);
  const latest = sorted[0];
  if (!latest) return null;
  const text = (notice: NewsNotice) => t.gov[notice.title] ?? notice.title;
  const greek = (notice: NewsNotice) => lang !== "el" && !t.gov[notice.title];
  const closeForNavigation = (willConfirm: boolean) => { confirming.current = willConfirm; setOpen(false); };
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)_auto]">
    <span className="col-start-1 row-start-1 inline-flex items-center gap-1.5 font-semibold"><span className="size-2 rounded-full bg-brand" aria-hidden="true" />{t.intro.latest(fmtDate(latest.date, { day: "numeric", month: "short" }))}</span>
    <NewsLink href={latest.url || ""} title={latest.title} className="group col-span-2 col-start-1 row-start-2 inline-flex min-h-11 min-w-0 items-center rounded-lg py-1 text-foreground/85 underline-offset-4 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:col-span-1 sm:col-start-2 sm:row-start-1">
      <span className="min-w-0 break-words group-hover:underline" lang={greek(latest) ? "el" : undefined}>{text(latest)}<ArrowUpRight className="ml-1 inline size-3.5 align-text-bottom" aria-hidden="true" /></span>
    </NewsLink>
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button ref={trigger} type="button" variant="ghost" className="col-start-2 row-start-1 min-h-11 shrink-0 gap-1.5 px-2 text-sm text-brand hover:bg-brand/10 sm:col-start-3">{t.news.viewAll}<ChevronDown className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" /></Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={16} aria-labelledby={titleId}
          className="z-40 flex max-h-[min(32rem,var(--radix-popover-content-available-height))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border bg-card text-foreground shadow-xl outline-none sm:w-[30rem] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
          onCloseAutoFocus={(event) => { if (confirming.current) { event.preventDefault(); confirming.current = false; } }}>
          <div className="flex shrink-0 items-center gap-3 border-b py-3 pl-4 pr-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary"><Newspaper className="size-4" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1"><h2 id={titleId} className="text-base font-semibold">{t.news.allTitle}</h2><p className="text-xs text-muted-foreground">{t.news.articleCount(sorted.length)}</p></div>
            <Popover.Close asChild><Button type="button" variant="ghost" size="icon" aria-label={t.news.close}><X className="size-4" aria-hidden="true" /></Button></Popover.Close>
          </div>
          <ul className="m-0 min-h-0 list-none overflow-y-auto overscroll-contain p-1.5">
            {sorted.map((notice) => <li key={notice.url || notice.title}>
              <NewsLink href={notice.url || ""} title={notice.title} restoreFocus={trigger} onNavigate={closeForNavigation}
                className="group grid min-h-16 grid-cols-[minmax(0,1fr)_1rem] gap-x-3 gap-y-1 rounded-lg px-3 py-3 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand active:bg-muted">
                <span className="text-xs text-muted-foreground">{fmtDate(notice.date, { day: "numeric", month: "short", year: "numeric" })} · {notice.source}</span>
                <ArrowUpRight className="row-span-2 mt-1 size-4 text-muted-foreground group-hover:text-brand group-focus-visible:text-brand" aria-hidden="true" />
                <span className="break-words text-sm font-medium leading-relaxed" lang={greek(notice) ? "el" : undefined}>{text(notice)}</span>
              </NewsLink>
            </li>)}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  </div>;
}
