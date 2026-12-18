import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { PriorityFeed } from "@/components/dashboard/PriorityFeed";
import { RightRail } from "@/components/dashboard/RightRail";
import { TeamProgress } from "@/components/dashboard/TeamProgress";
import { TimeToValue } from "@/components/dashboard/TimeToValue";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { FirstRunGate } from "@/components/onboarding/FirstRunGate";

export default function Dashboard() {
  return (
    <div className="flex min-h-0 flex-1">
      <FirstRunGate />
      {/* Main column: header + KPIs pinned, everything below scrolls. Its scrollbar lane (10px + 6px) is the 16px gap before the rail. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-none flex-col gap-4 pb-4 pr-4">
          <DashboardHeader />
          <KpiRow />
        </div>
        <ScrollArea>
          <div className="flex flex-col gap-4">
            <PriorityFeed />
            <TeamProgress />
            <TimeToValue />
          </div>
        </ScrollArea>
      </div>

      {/* Right rail: its own scroll */}
      <div className="flex min-h-0 w-[376px] flex-none flex-col">
        <ScrollArea>
          <RightRail />
        </ScrollArea>
      </div>
    </div>
  );
}
