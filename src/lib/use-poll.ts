import { useEffect, useRef } from 'react';

/** Repeats while the page is visible, and right away when someone comes back to it. */
export function usePoll(work: () => Promise<unknown>, every: number, on = true) {
  const latest = useRef(work);
  latest.current = work;
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let busy = false;
    const run = async () => {
      if (busy) return;
      busy = true;
      clearTimeout(timer);
      await latest.current().catch(() => undefined);
      busy = false;
      if (!stopped && !document.hidden) timer = setTimeout(run, every);
    };
    const wake = () => { if (!document.hidden) void run(); };
    void run();
    document.addEventListener('visibilitychange', wake);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [every, on]);
}
