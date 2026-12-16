"use client";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, Minus } from "@phosphor-icons/react/dist/ssr";
import { Card } from "@/components/Card";
import { Sparkline } from "./Sparkline";
import { kpis, trendColors } from "@/data/mock-data";
import { useWork, type TabKey } from "@/lib/work-store";

// Which list each KPI counts.
const KPI_TAB: Record<string, TabKey> = { "needs-action": "priority", reviews: "reviews", blocked: "blocked", "due-today": "due", assigned: "assigned" };

const ARROW = { up: ArrowUp, down: ArrowDown, flat: Minus };

export function KpiRow() {
  const work = useWork();
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">
      {kpis.map((k) => {
        const Arrow = ARROW[k.trend];
        const color = trendColors[k.tone];
        return (
          <Card key={k.id} className="flex flex-col p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-text-2">{k.label}</span>
              <Link
                href={k.href}
                aria-label={k.label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFC3B3] bg-tile text-text-3 transition-colors hover:border-flame"
              >
                <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[32px] font-semibold leading-9">{work.count(KPI_TAB[k.id], k.value)}</span>
              <Arrow size={16} weight="bold" style={{ color }} aria-hidden />
            </div>
            <p className="mt-1 text-[12px] text-text-2">{k.sub}</p>
            <div className="mt-3 flex min-h-7 items-end"><Sparkline values={k.spark} color={k.dot} /></div>
          </Card>
        );
      })}
    </div>
  );
}
