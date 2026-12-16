// The one demo clock. "Now" is Tuesday 15 Dec 2026, 10:12 and moves forward one minute per real minute
// of the session. Nothing in the app reads the computer's real date or time.
import { NOW_DATE, NOW_TIME } from "@/data/mock-data";

const KEY = "workradar-demo-clock-start";
let fallbackStart: number | undefined;

/** Real milliseconds when this browser tab's demo session began. */
function sessionStart(): number {
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (saved && Number.isFinite(+saved)) return +saved;
    const t = Date.now();
    window.sessionStorage.setItem(KEY, String(t));
    return t;
  } catch {
    return (fallbackStart ??= Date.now());
  }
}

export function demoNow(): { date: string; time: string; stamp: string } {
  const [h, m] = NOW_TIME.split(":").map(Number);
  const elapsed = typeof window === "undefined" ? 0 : Math.floor((Date.now() - sessionStart()) / 60000);
  const t = Math.min(h * 60 + m + elapsed, 23 * 60 + 59); // the demo day ends at 23:59
  const time = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  return { date: NOW_DATE, time, stamp: `${NOW_DATE}, ${time}` };
}
