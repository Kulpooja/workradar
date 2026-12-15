import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { PriorityFeed } from "@/components/dashboard/PriorityFeed";
import { RightRail } from "@/components/dashboard/RightRail";
import { TeamProgress } from "@/components/dashboard/TeamProgress";
import { TimeToValue } from "@/components/dashboard/TimeToValue";

export default function Dashboard() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-4">
        <DashboardHeader />
        <KpiRow />
        <PriorityFeed />
        <TeamProgress />
        <TimeToValue />
      </div>
      <RightRail />
    </div>
  );
}
