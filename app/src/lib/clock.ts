import * as React from "react";

// Recheck time on minute boundaries and when returning to the page. Hidden tabs do no timer work.
export function useNow() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      setNow(new Date());
      if (!document.hidden) timer = setTimeout(tick, 60000 - Date.now() % 60000 + 25);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", tick); window.removeEventListener("focus", tick); };
  }, []);
  return now;
}
