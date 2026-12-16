"use client";
import Link from "next/link";
import { Clock } from "@phosphor-icons/react/dist/ssr";
import { Sparkle } from "@/components/icons";
import { useWork, inTab } from "@/lib/work-store";
import { NOW, blockedInfo, fallbackSummary, people, greeting, nextMeeting, summaryStrip as s, syncedLabel } from "@/data/mock-data";

const pill = "inline-flex h-[26px] items-center gap-1.5 rounded-[13px] border px-2.5 text-[13px] font-medium whitespace-nowrap";

export function DashboardHeader() {
  // The strip follows the shared store: the count and the top blocker (the one that clears most tasks).
  const work = useWork();
  const blocked = work.items.filter((i) => inTab(i, "blocked") && blockedInfo[i.id]);
  const top = blocked.reduce<(typeof blocked)[number] | undefined>((a, b) => (!a || blockedInfo[b.id].blocking > blockedInfo[a.id].blocking ? b : a), undefined);
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-text-2">{NOW.date}</p>
        <h2 className="mt-1 text-[24px] font-semibold leading-8">{greeting}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={pill} style={{ backgroundColor: "#FFE3D6", borderColor: "#FF9F7A", color: "#8A2A00" }}>
            <Clock size={14} aria-hidden />
            {nextMeeting}
          </span>
          <span className={pill} style={{ backgroundColor: "#DDF5E6", borderColor: "#8EDDB0", color: "#17663A" }}>
            <span aria-hidden className="h-2 w-2 rounded-full bg-[#17663A]" />
            {syncedLabel}
          </span>
        </div>
      </div>

      <div
        title={`${s.label}: ${fallbackSummary.sources.join(" · ")}`}
        className="flex w-full items-center gap-4 rounded-card border border-ai-line bg-ai-bg px-5 py-3 lg:w-[60%] lg:shrink-0"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-ai-icon text-white">
          <Sparkle size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium tracking-[.06em] text-[#0E3A66]">{s.label}</p>
          <p className="truncate text-[14px]">
            {s.count(blocked.length)} · {top ? (<><b className="font-semibold">{people[top.owner].name}</b> {blockedInfo[top.id].summary}</>) : s.none}
          </p>
        </div>
        {top && (
          <Link href={s.href} className="whitespace-nowrap rounded-sm text-[14px] font-semibold text-[#B33500] hover:underline">
            {s.action}
          </Link>
        )}
      </div>
    </div>
  );
}
