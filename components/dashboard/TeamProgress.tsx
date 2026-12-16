"use client";
import { useState } from "react";
import { Button } from "@/components/Button";
import { AIBox } from "@/components/AIBox";
import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/Card";
import { useToast } from "@/components/Toast";
import { dashboardCopy as t, people, stages, teamProgress, teamSuggestion, type StageCounts } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

type Row = { key: string; name: string; role: string; avatar?: string; counts: StageCounts };
const total = (c: StageCounts) => Object.values(c).reduce((a, b) => a + (b ?? 0), 0);

function buildRows(by: "person" | "role", source: { id: string; role: string; counts: StageCounts }[]): Row[] {
  if (by === "person") {
    return source.map((r) => ({ key: r.id, name: people[r.id].name, role: r.role, avatar: r.id, counts: r.counts }));
  }
  const map = new Map<string, Row>();
  for (const r of source) {
    const row = map.get(r.role) ?? { key: r.role, name: r.role, role: "", counts: {} };
    for (const s of stages) row.counts[s.key] = (row.counts[s.key] ?? 0) + (r.counts[s.key] ?? 0);
    map.set(r.role, row);
  }
  return [...map.values()];
}

export function TeamProgress() {
  const [by, setBy] = useState<"person" | "role">("person");
  const toast = useToast();
  const work = useWork();
  const rows = buildRows(by, work.teamRows);
  const max = Math.max(...rows.map((r) => total(r.counts)));

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-semibold">{t.teamTitle}</h3>
          <p className="text-[13px] text-text-2">{t.teamSub(teamProgress.sprint, teamProgress.tasks + work.items.filter((i) => i.src === "WorkRadar").length)}</p>
        </div>
        <div role="group" className="flex rounded-control border border-line-strong bg-white p-0.5">
          {([["person", t.byPerson], ["role", t.byRole]] as const).map(([k, label]) => (
            <button
              key={k}
              aria-pressed={by === k}
              onClick={() => setBy(k)}
              className={`h-7 cursor-pointer rounded-chip px-3 text-[13px] font-medium transition-colors ${
                by === k ? "bg-espresso text-white" : "text-text-2 hover:bg-flame-wash hover:text-[#8F2A00]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-3">
            <div className="flex w-[180px] shrink-0 items-center gap-2">
              {r.avatar && <Avatar id={r.avatar} />}
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium leading-4">{r.name}</p>
                {r.role && <p className="text-[12px] text-text-2">{r.role}</p>}
              </div>
            </div>
            <div className="flex h-6 flex-1 overflow-hidden rounded-chip bg-tile">
              {stages.map((s) => {
                const n = r.counts[s.key] ?? 0;
                if (!n) return null;
                return (
                  <span
                    key={s.key}
                    title={`${s.label}: ${n}`}
                    className="flex items-center justify-center border-r border-white text-[11px] font-semibold last:border-r-0"
                    style={{ width: `${(n / max) * 100}%`, backgroundColor: s.color, color: s.key === "notStarted" ? "#3D352E" : "#fff" }}
                  >
                    {n}
                  </span>
                );
              })}
            </div>
            <span className="w-14 shrink-0 text-right text-[12px] text-text-2">{t.tasksLabel(total(r.counts))}</span>
          </li>
        ))}
      </ul>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
        {stages.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5 text-[12px] text-text-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>

      <AIBox className="mt-4">
        <p>{teamSuggestion}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => toast(t.reassignToast, () => {})}>
          {t.reassign}
        </Button>
      </AIBox>
    </Card>
  );
}
