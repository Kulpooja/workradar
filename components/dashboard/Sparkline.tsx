/** Dot-matrix sparkline: one column per value, 4px dots, column height = value. */
export function Sparkline({ values, color }: { values: number[]; color: string }) {
  return (
    <div aria-hidden className="flex items-end gap-[3px]">
      {values.map((v, i) => (
        <div key={i} className="flex flex-col-reverse gap-[2px]">
          {Array.from({ length: v }).map((_, j) => (
            <span key={j} className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
          ))}
        </div>
      ))}
    </div>
  );
}
