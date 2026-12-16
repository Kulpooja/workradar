"use client";
import { useEffect, useRef, useState } from "react";
import {
  CalendarBlank, ChatCircle, DotsThree, EnvelopeSimple, GithubLogo, HourglassMedium,
  Info, SlackLogo, Stack, User,
} from "@phosphor-icons/react";
import { Card } from "./Card";
import { Chip } from "./Chip";
import { ProgressRing } from "./ProgressRing";
import { AvatarStack } from "./Avatar";
import { IconButton } from "./Button";
import { Checkbox } from "./Checkbox";
import { JiraMark, RadarMark, Sparkle } from "./icons";
import { SnoozeOptions } from "./SnoozeMenu";
import { cachedFlagReason } from "@/lib/ai-cache";
import { useWork } from "@/lib/work-store";
import { actionCopy, bookCopy, feedPage, ui, type FeedItem, type Source } from "@/data/mock-data";

export const SOURCE_ICON: Record<Source | "WorkRadar", React.ComponentType<{ size?: number }>> = {
  WorkRadar: RadarMark,
  GitHub: GithubLogo,
  Slack: SlackLogo,
  Email: EnvelopeSimple,
  Jira: JiraMark,
};
const META_ICON = { stage: Stack, wait: HourglassMedium, due: CalendarBlank, user: User };

export type FeedCardActions = {
  onOpen?: (item: FeedItem) => void;
  onAssign?: (item: FeedItem) => void;
  onMarkDone?: (item: FeedItem) => void;
  onSnooze?: (item: FeedItem, option: string) => void;
  onBookSlot?: (item: FeedItem) => void;
  onOpenSource?: (item: FeedItem) => void;
};

export function FeedCard({
  item,
  selected,
  onSelect,
  ...actions
}: { item: FeedItem & { status?: "open" | "done" | "snoozed" }; selected?: boolean; onSelect?: (item: FeedItem) => void } & FeedCardActions) {
  const [whyOpen, setWhyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [snoozing, setSnoozing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const SourceIcon = SOURCE_ICON[item.src];
  const blocked = item.chip.toLowerCase().startsWith("blocked");
  const finished = item.status === "done";
  const booking = useWork().bookings[item.id];

  const closeMenu = () => { setMenuOpen(false); setSnoozing(false); };
  const showWhy = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setWhyOpen(true); };
  const hideWhy = () => { closeTimer.current = setTimeout(() => setWhyOpen(false), 120); };

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) closeMenu(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeMenu(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  useEffect(() => {
    if (!whyOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setWhyOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [whyOpen]);

  const menu: { label: string; run?: (i: FeedItem) => void; show: boolean; keepOpen?: boolean }[] = [
    { label: ui.menu.assign, run: actions.onAssign, show: true },
    { label: ui.menu.markDone, run: actions.onMarkDone, show: !finished },
    { label: ui.menu.snooze, run: () => setSnoozing(true), show: !finished, keepOpen: true },
    { label: ui.menu.bookSlot, run: actions.onBookSlot, show: blocked },
    { label: ui.menu.openIn(item.src), run: actions.onOpenSource, show: item.src !== "WorkRadar" },
  ];

  return (
    <Card className={`relative p-5 ${selected ? "!border-flame" : ""}`}>
      {/* top-right controls */}
      <div className="absolute right-4 top-4 flex gap-2">
        <IconButton
          label={ui.menu.infoLabel}
          aria-expanded={whyOpen}
          onMouseEnter={showWhy}
          onMouseLeave={hideWhy}
          onFocus={showWhy}
          onBlur={hideWhy}
        >
          <Info size={16} />
        </IconButton>
        <div ref={menuRef} className="relative">
          <IconButton label={ui.menu.label} aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}>
            <DotsThree size={16} weight="bold" />
          </IconButton>
          {menuOpen && (
            <div role="menu" className="absolute right-0 top-9 z-20 w-56 rounded-control border border-line bg-white p-1 shadow-[0_8px_24px_rgba(28,22,18,.12)]">
              {snoozing ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSnoozing(false)}
                    className="block w-full cursor-pointer rounded-chip px-3 py-2 text-left text-[13px] text-text-2 hover:bg-flame-wash hover:text-[#8F2A00]"
                  >
                    ← {actionCopy.snoozeBack}
                  </button>
                  <SnoozeOptions onPick={(o) => { closeMenu(); actions.onSnooze?.(item, o); }} />
                </>
              ) : (
                menu.filter((m) => m.show).map((m) => (
                  <button
                    key={m.label}
                    role="menuitem"
                    type="button"
                    onClick={() => { if (!m.keepOpen) closeMenu(); m.run?.(item); }}
                    className="block w-full cursor-pointer rounded-chip px-3 py-2 text-left text-[14px] text-espresso hover:bg-flame-wash hover:text-[#8F2A00]"
                  >
                    {m.label}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* source tile + chip */}
      <div className="flex items-center gap-2 pr-[76px]">
        {onSelect && <Checkbox checked={!!selected} onChange={() => onSelect(item)} label={feedPage.selectItem(item.title)} />}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={item.src}>
          <SourceIcon size={18} />
        </span>
        <Chip>{item.chip}</Chip>
        {booking && <Chip>{bookCopy.chip(booking)}</Chip>}
        <span className="min-w-0 truncate text-[12px] text-text-2" title={item.ref}>{item.ref}</span>
      </div>

      <h3 className="mt-3 text-[16px] font-semibold leading-6">
        {actions.onOpen ? (
          <button type="button" onClick={() => actions.onOpen?.(item)} className="cursor-pointer rounded-sm text-left hover:text-flame hover:underline">
            {item.title}
          </button>
        ) : item.title}
      </h3>

      <ul className="mt-2 space-y-1">
        {item.meta.map((m) => {
          const Icon = META_ICON[m.icon];
          return (
            <li key={m.label} className="flex items-center gap-2 text-[13px] text-text-2">
              <Icon size={16} className="shrink-0 text-text-3" />
              <span>{m.label}</span>
              <span className="text-espresso">{m.value}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center justify-between">
        <AvatarStack ids={item.assignees} />
        <div className="flex items-center gap-4 text-[13px] text-text-2">
          <span className="inline-flex items-center gap-1"><ProgressRing done={item.progress[0]} total={item.progress[1]} />{item.progress[0]}/{item.progress[1]}</span>
          <span className="inline-flex items-center gap-1"><ChatCircle size={16} />{item.comments}</span>
        </div>
      </div>

      {/* "Why it's flagged" popover, inside the card */}
      {whyOpen && (
        <div
          role="tooltip"
          onMouseEnter={showWhy}
          onMouseLeave={hideWhy}
          className="absolute left-3 right-3 top-14 z-10 rounded-card border border-line bg-white p-4 shadow-[0_8px_24px_rgba(28,22,18,.14)]"
        >
          <p className="text-[12px] font-semibold tracking-[.04em]">{ui.why.title}</p>
          <p className="mt-2 text-[14px] leading-5">{cachedFlagReason(item.id) ?? item.why.reason}</p>
          {blocked && item.why.stuck && (
            <p className="mt-2 flex gap-2 rounded-control bg-[#F3F8FF] p-2 text-[13px] leading-5 text-[#0E3A66]">
              <Sparkle size={16} className="mt-0.5 shrink-0" />
              <span><b className="font-semibold">{feedPage.whyStuck}</b> {item.why.stuck}</span>
            </p>
          )}
          <p className="mt-2 text-[12px] text-text-2">{ui.why.rule}: {item.why.rule}</p>
          <p className="mt-1 text-[12px] text-text-2">{ui.why.synced(item.why.source)}</p>
          <p className="mt-1 text-[12px] text-text-2">{ui.why.note}</p>
          <button
            type="button"
            onClick={() => actions.onOpen?.(item)}
            className="mt-3 cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
          >
            {ui.why.open}
          </button>
        </div>
      )}
    </Card>
  );
}
