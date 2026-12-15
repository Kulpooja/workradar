"use client";

export type TabDef = { key: string; label: string; count: number };

/** Underline tabs with count pills. Active tab: 2px flame underline. */
export function Tabs({ tabs, active, onChange, label }: { tabs: readonly TabDef[]; active: string; onChange: (key: string) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((x) => {
        const on = x.key === active;
        return (
          <button
            key={x.key}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(x.key)}
            className={`-mb-px flex h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 text-[14px] font-medium transition-colors ${
              on ? "border-flame text-espresso" : "border-transparent text-text-2 hover:text-espresso"
            }`}
          >
            {x.label}
            <span
              className="rounded-pill px-2 text-[12px] font-semibold leading-5"
              style={on ? { backgroundColor: "#FFE3D6", color: "#8A2A00" } : { backgroundColor: "#F3EEE6", color: "#6E645B" }}
            >
              {x.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
