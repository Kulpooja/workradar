import { ChartBar, ClockCounterClockwise, Eye, GearSix, ListChecks, Prohibit, SquaresFour, UserCheck } from "@phosphor-icons/react";

/** The sidebar icons, shared so the breadcrumb shows the very same icon as the sidebar item. */
export const NAV_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  dashboard: SquaresFour, todo: ListChecks, reviews: Eye, assigned: UserCheck,
  blocked: Prohibit, logs: ClockCounterClockwise, reports: ChartBar, settings: GearSix,
};
