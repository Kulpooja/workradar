/** 16px progress ring: track #E8DFD2, fill #1C1612. */
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 6;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(done / total, 1) : 0;
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden className="shrink-0 -rotate-90">
      <circle cx="8" cy="8" r={r} fill="none" stroke="#E8DFD2" strokeWidth="2" />
      <circle cx="8" cy="8" r={r} fill="none" stroke="#1C1612" strokeWidth="2" strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`} />
    </svg>
  );
}
