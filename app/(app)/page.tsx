import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { PriorityFeed } from "@/components/dashboard/PriorityFeed";
import { RightRail } from "@/components/dashboard/RightRail";
import { TeamProgress } from "@/components/dashboard/TeamProgress";
import { TimeToValue } from "@/components/dashboard/TimeToValue";
import { ScrollArea } from "@/components/shell/ScrollArea";

export default function Dashboard() {
  return (
    <div className="flex min-h-0 flex-1 gap-4">
      {/* Main column: header + KPIs pinned, everything below scrolls */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-none flex-col gap-4">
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
      <div className="flex min-h-0 w-[360px] flex-none flex-col">
        <ScrollArea className="ml-0 pl-0">
          <RightRail />
        </ScrollArea>
      </div>
    </div>
  );
}
