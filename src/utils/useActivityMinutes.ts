import { useEffect, useRef } from "react";
import { recordDaily } from "./dailyProgress";

/* Real-activity minutes: while a lesson / the simulator is open, every 60 seconds of
   activity adds one minute to today's total (emg_daily_v1). Time only counts while the page
   is visible AND the learner interacted during the last 60 seconds — after 60 seconds without
   a tap / key / scroll / pointer move the counter pauses until the next interaction.
   Partial minutes are kept across screens (module level) so switching lessons loses nothing. */

const IDLE_LIMIT_MS = 60_000;
const MINUTE_MS = 60_000;
const TICK_MS = 1_000;
const INTERACTION_EVENTS = ["pointerdown", "pointermove", "keydown", "scroll", "wheel", "touchstart"] as const;

let pendingMs = 0;

export function useActivityMinutes(goalMinutes: number, enabled = true): void {
  const goalRef = useRef(goalMinutes);
  goalRef.current = goalMinutes;

  useEffect(() => {
    if (!enabled) return undefined;
    let lastInteraction = Date.now(); // opening the screen counts as an interaction
    let previousTick = Date.now();
    const mark = () => { lastInteraction = Date.now(); };
    for (const name of INTERACTION_EVENTS) window.addEventListener(name, mark, { passive: true, capture: true });
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.min(Math.max(now - previousTick, 0), 5_000);
      previousTick = now;
      if (document.visibilityState !== "visible") return;
      if (now - lastInteraction > IDLE_LIMIT_MS) return;
      pendingMs += elapsed;
      while (pendingMs >= MINUTE_MS) {
        pendingMs -= MINUTE_MS;
        recordDaily("minutes", 1, goalRef.current);
      }
    }, TICK_MS);
    return () => {
      window.clearInterval(timer);
      for (const name of INTERACTION_EVENTS) window.removeEventListener(name, mark, { capture: true } as EventListenerOptions);
    };
  }, [enabled]);
}
