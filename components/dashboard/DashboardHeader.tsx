"use client";
import Link from "next/link";
import { ArrowClockwise, ArrowsClockwise, Clock } from "@phosphor-icons/react/dist/ssr";
import { Sparkle } from "@/components/icons";
import { IconButton } from "@/components/Button";
import { useWork, inTab } from "@/lib/work-store";
import { useAiSummary } from "@/lib/use-ai-summary";
import { cachedLabel } from "@/lib/ai-cache";
import { useProfile } from "@/lib/profile";
import { NOW, itemHref, blockedInfo, feed, greetingFor, nextMeeting, summaryStrip as s, syncedLabel } from "@/data/mock-data";

const pill = "inline-flex h-[26px] items-center gap-1.5 rounded-[13px] border px-2.5 text-[13px] font-medium whitespace-nowrap";

export function DashboardHeader() {
  // The strip follows the shared store: the count and the top blocker (the one that clears most tasks).
  const work = useWork();
  const profile = useProfile();
  const blocked = work.items.filter((i) => inTab(i, "blocked") && blockedInfo[i.id]);
  const top = blocked.reduce<(typeof blocked)[number] | undefined>((a, b) => (!a || blockedInfo[b.id].blocking > blockedInfo[a.id].blocking ? b : a), undefined);
  const openIds = work.items.filter((i) => i.status === "open").map((i) => i.id);
  const { state, refresh } = useAiSummary(openIds);
  const loading = state.status === "loading";
  const data = state.status === "ready" ? state.data : null;
  const isFallback = !!data?.isFallback;
  // Items the AI is not sure about. Each one links to its Item Details page.
  const checks = (data?.items ?? []).filter((x) => x.needs_check && feed.some((f) => f.id === x.id));
  const checkTitles = checks.map((x) => feed.find((f) => f.id === x.id)?.title).join(", ");
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-text-2">{NOW.date}</p>
        <h2 className="mt-1 text-[24px] font-semibold leading-8">{greetingFor(profile.first)}</h2>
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

      <div className="group relative flex w-full items-center gap-4 rounded-card border border-ai-line bg-ai-bg px-5 py-3 lg:w-[60%] lg:shrink-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-ai-icon text-white">
          <Sparkle size={18} />
        </div>
        <div className="min-w-0 flex-1" aria-live="polite" aria-busy={loading}>
          <p className="flex items-center gap-2 text-[12px] font-medium tracking-[.06em] text-[#0E3A66]">
            {s.label}
            {isFallback && <span className="font-normal tracking-normal text-text-2">· {s.fallbackNote}</span>}
          </p>
          {loading ? (
            <div className="mt-1">
              <div className="shimmer h-4 w-3/4 rounded-sm" aria-hidden />
              <p className="mt-1 text-[12px] text-text-2">{s.loading}</p>
            </div>
          ) : (
            <>
              <p className="truncate text-[14px]">{data?.text}</p>
              {!isFallback && <p className="text-[12px] text-text-2">{s.aiNote}</p>}
            </>
          )}
        </div>
        {!loading && checks.length > 0 && (
          <Link
            href={itemHref(checks[0].id, "dashboard")}
            title={data?.checkText ?? s.checkThisTitle(checkTitles)}
            className="inline-flex h-[24px] items-center gap-1.5 whitespace-nowrap rounded-chip border px-2 text-[12px] font-medium hover:bg-[#FFE9A8]"
            style={{ backgroundColor: "#FFF3CC", borderColor: "#6B4E0061", color: "#6B4E00" }}
          >
            <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-[#6B4E00]" />
            {s.checkThis}
          </Link>
        )}
        {!loading && top && (
          <Link href={s.href} className="whitespace-nowrap rounded-sm text-[14px] font-semibold text-[#B33500] hover:underline">
            {s.action}
          </Link>
        )}
        <IconButton label={isFallback ? s.retryLabel : s.regenerateLabel} onClick={() => void refresh()} disabled={loading}>
          {isFallback ? <ArrowClockwise size={18} /> : <ArrowsClockwise size={18} />}
        </IconButton>
        {!loading && data && (
          <div role="tooltip" className="pointer-events-none absolute left-14 top-full z-10 mt-1 hidden max-w-[420px] rounded-control border border-line bg-white px-3 py-2 text-[12px] text-text-2 shadow-sm group-hover:block">
            <span className="font-semibold text-espresso">{s.sourcesLabel}:</span> {data.sources.join(" · ")}
            {data.origin === "cached" && <span className="mt-1 block">{cachedLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
