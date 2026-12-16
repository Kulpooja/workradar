"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChartBar, ClockCounterClockwise, Eye, GearSix, ListChecks, Prohibit, SquaresFour, UserCheck,
} from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { brand, me, nav, settingsNav, type NavItem } from "@/data/mock-data";
import { useWork, type TabKey } from "@/lib/work-store";

// Badges that follow the shared store.
const BADGE_TAB: Record<string, TabKey> = { "/feed?tab=Reviews": "reviews", "/blocked": "blocked" };

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  dashboard: SquaresFour, todo: ListChecks, reviews: Eye, assigned: UserCheck,
  blocked: Prohibit, logs: ClockCounterClockwise, reports: ChartBar, settings: GearSix,
};

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = ICONS[item.icon];
  const work = useWork();
  const tab = BADGE_TAB[item.href];
  const count = item.count !== undefined && tab ? work.count(tab, item.count) : item.count;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`relative flex h-10 items-center gap-3 rounded-control px-3 text-[14px] font-medium transition-colors ${
        active ? "bg-[#2E251F] text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      {active && <span aria-hidden className="absolute bottom-0 left-0 top-0 w-[3px] rounded-full bg-flame" />}
      <Icon size={20} />
      <span className="flex-1">{item.label}</span>
      {count !== undefined && (
        <span
          className="inline-flex h-[22px] min-w-6 items-center justify-center rounded-[11px] px-2 text-[12px] font-semibold leading-none"
          style={{ backgroundColor: item.badge?.bg ?? "#FFFFFF26", color: item.badge?.fg ?? "#fff" }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const path = usePathname();
  const current = (useSearchParams().get("tab") ?? "").toLowerCase();
  // A link with ?tab= is active only on that tab; To Do is active on /feed for every other tab.
  const isActive = (href: string) => {
    const [p, q] = href.split("?");
    if (p !== path) return false;
    const want = new URLSearchParams(q).get("tab")?.toLowerCase();
    if (want) return current === want;
    return p === "/feed" ? current !== "reviews" : true;
  };

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col rounded-drawer bg-espresso px-4 py-5 text-white">
      <Link href="/" className="mb-6 flex items-center gap-2.5 rounded-control px-2 text-[18px] font-semibold text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-control bg-flame">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 12l6-6" />
          </svg>
        </span>
        {brand}
      </Link>

      <nav className="scroll-thin flex-1 space-y-6 overflow-y-auto" aria-label="Main">
        {nav.map((g) => (
          <div key={g.group}>
            <p className="mb-2 px-3 text-[12px] font-medium uppercase tracking-[.04em] text-white/50">{g.group}</p>
            <div className="space-y-1">
              {g.items.map((i) => <NavLink key={i.href} item={i} active={isActive(i.href)} />)}
            </div>
          </div>
        ))}
        <NavLink item={settingsNav} active={isActive(settingsNav.href)} />
      </nav>

      <div className="mt-4 flex items-center gap-3 rounded-card bg-white/10 p-3">
        <Avatar id={me.id} />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium">{me.name}</p>
          <p className="truncate text-[12px] text-white/60">{me.role}</p>
        </div>
      </div>
    </aside>
  );
}
