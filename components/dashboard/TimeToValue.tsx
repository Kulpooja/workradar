import { Card } from "@/components/Card";
import { dashboardCopy as t, timeToValue } from "@/data/mock-data";

export function TimeToValue() {
  const max = Math.max(...timeToValue.bars.map((b) => b.hours));
  return (
    <Card className="p-5">
      <h3 className="text-[18px] font-semibold">{t.ttvTitle}</h3>
      <div className="mt-6 flex h-40 items-end gap-3">
        {timeToValue.bars.map((b) => {
          const today = b.label === "Today";
          return (
            <div key={b.label} tabIndex={0} className="group flex h-full flex-1 flex-col items-center justify-end gap-1 rounded-chip">
              <span className="text-[12px] font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t.hours(b.hours)}
              </span>
              <div
                className="w-full rounded-t-chip"
                style={{ height: `${(b.hours / max) * 100}%`, backgroundColor: today ? timeToValue.todayColor : timeToValue.color }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-3">
        {timeToValue.bars.map((b) => (
          <span key={b.label} className={`flex-1 text-center text-[12px] ${b.label === "Today" ? "font-semibold text-espresso" : "text-text-2"}`}>
            {b.label}
          </span>
        ))}
      </div>
      <p className="mt-3 text-[13px] text-text-2">{t.ttvCaption}</p>
    </Card>
  );
}
