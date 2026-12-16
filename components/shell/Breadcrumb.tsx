"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CaretRight, MagnifyingGlass } from "@phosphor-icons/react";
import { SOURCE_ICON } from "@/components/FeedCard";
import { NAV_ICONS } from "@/components/shell/nav-icons";
import { breadcrumbCopy as t, feedPage, nav, settingsNav, type FeedItem } from "@/data/mock-data";

/** sessionStorage key where the top bar remembers the last page that is not an Item Details page. */
export const PREV_KEY = "workradar-prev-page";

type Icon = React.ComponentType<{ size?: number }>;

/** Label and sidebar icon for a page the user came from ("/feed?tab=Reviews", "/search?q=..."). */
export function crumbFor(href: string): { label: string; Icon: Icon } {
  const [path, query = ""] = href.split("?");
  const params = new URLSearchParams(query);
  if (path === "/feed") {
    const tab = feedPage.tabs.find((x) => x.label.toLowerCase() === (params.get("tab") ?? "").toLowerCase());
    return { label: tab && tab.key !== "priority" ? t.todoTab(tab.label) : t.todo, Icon: NAV_ICONS.todo };
  }
  if (path === "/search") {
    const q = params.get("q")?.trim();
    return { label: q ? t.search(q) : t.searchPlain, Icon: MagnifyingGlass };
  }
  const entry = [...nav.flatMap((g) => g.items), settingsNav].find((i) => i.href === path);
  return { label: entry?.label ?? t.todo, Icon: entry ? NAV_ICONS[entry.icon] : NAV_ICONS.todo };
}

/** Item Details only: [icon] Previous page › [icon] this item. */
export function Breadcrumb({ item }: { item?: FeedItem }) {
  const from = useSyncExternalStore(
    () => () => {},
    () => { try { return window.sessionStorage.getItem(PREV_KEY) ?? ""; } catch { return ""; } },
    () => "",
  );
  const prev = crumbFor(from || "/feed");
  const Current = item ? SOURCE_ICON[item.src] : undefined;
  return (
    <nav aria-label={t.label} className="mb-3 min-w-0">
      <ol className="flex h-6 min-w-0 items-center text-[16px] leading-6">
        <li className="flex min-w-0 shrink-0 items-center">
          <Link
            href={from || "/feed"}
            className="group flex max-w-[280px] items-center gap-2 rounded-sm text-[#8A7F73] hover:text-text-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          >
            <prev.Icon size={18} />
            <span className="truncate font-normal group-hover:underline">{prev.label}</span>
          </Link>
        </li>
        <li aria-hidden className="mx-3 flex shrink-0 items-center text-[#B9AC9B]"><CaretRight size={16} /></li>
        <li className="flex min-w-0 items-center gap-2 text-flame" aria-current="page">
          {Current && <Current size={18} />}
          <span className="truncate font-semibold" title={item?.title}>{item?.title ?? t.fallback}</span>
        </li>
      </ol>
    </nav>
  );
}
