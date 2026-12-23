import { useEffect, useRef, useState } from "preact/hooks";

/**
 * Seconds left until the deadline, or null without a clock. It works from the wall clock, so a tab that
 * sleeps can't gain time.
 */
export function useClock(deadline: number | null, onEnd: () => void): number | null {
  const [now, setNow] = useState(() => Date.now());
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() >= deadline) {
        clearInterval(timer);
        end.current();
      }
    };
    const timer = setInterval(tick, 200);
    tick();
    return () => {
      clearInterval(timer);
    };
  }, [deadline]);
  return deadline === null ? null : Math.max(0, (deadline - now) / 1000);
}
