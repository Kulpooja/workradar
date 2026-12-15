import Link from "next/link";
import { AIBox } from "@/components/AIBox";
import { NOW, dashboardCopy as t, fallbackSummary, greeting, nextMeeting, syncedLabel } from "@/data/mock-data";

const pill = "inline-flex items-center rounded-pill border px-3 py-1 text-[13px] font-medium whitespace-nowrap";

export function DashboardHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="shrink-0">
        <p className="text-[13px] text-text-2">{NOW.date}</p>
        <h2 className="mt-1 text-[24px] font-semibold leading-8">{greeting}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={pill} style={{ backgroundColor: "#FFE3D6", borderColor: "#FF9F7A", color: "#8A2A00" }}>{nextMeeting}</span>
          <span className={pill} style={{ backgroundColor: "#DDF5E6", borderColor: "#8EDDB0", color: "#17663A" }}>{syncedLabel}</span>
        </div>
      </div>
      <AIBox className="w-full lg:max-w-[440px]">
        <p className="font-medium">{fallbackSummary.headline}</p>
        <p className="mt-1">{fallbackSummary.topBlocker}</p>
        <p className="mt-1 text-[12px] text-text-2">{t.summarySources}: {fallbackSummary.sources.join(" · ")}</p>
        <Link href="/feed" className="mt-2 inline-block rounded-sm font-medium text-flame hover:text-flame-hover hover:underline">
          {t.summaryAction}
        </Link>
      </AIBox>
    </div>
  );
}
