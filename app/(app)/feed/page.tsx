"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowsDownUp, BellSlash, CheckCircle, Funnel, Stack, User, UserPlus } from "@phosphor-icons/react";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { FeedCard } from "@/components/FeedCard";
import { FilterChip } from "@/components/FilterChip";
import { Tabs } from "@/components/Tabs";
import { useToast } from "@/components/Toast";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { feed, feedPage as t, type FeedItem } from "@/data/mock-data";

const isBlocked = (i: FeedItem) => i.chip.toLowerCase().startsWith("blocked");
const filters: Record<string, (i: FeedItem) => boolean> = {
  priority: () => true,
  blocked: isBlocked,
  reviews: (i) => i.chip.toLowerCase().startsWith("in review"),
  due: (i) => i.meta.some((m) => m.icon === "due" && m.value.startsWith("Today")),
  snoozed: () => false, // nothing is snoozed until the Snooze action is wired
  done: () => false,    // same for Done
};
const filterIcons = { source: Funnel, status: Stack, owner: User, sort: ArrowsDownUp };

export default function Feed() {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState("priority");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const barRef = useRef<HTMLDivElement>(null);
  const [barH, setBarH] = useState(0);

  const items = feed.filter(filters[tab]);
  const picked = items.filter((i) => selected.has(i.id)).length;
  const count = selected.size;
  const barVisible = count > 0;

  // Measure the floating bar so the cards can scroll fully above it.
  useEffect(() => {
    const el = barRef.current;
    if (!el) { setBarH(0); return; }
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight));
    ro.observe(el);
    setBarH(el.offsetHeight);
    return () => ro.disconnect();
  }, [barVisible]);

  const toggle = (item: FeedItem) =>
    setSelected((s) => { const n = new Set(s); if (n.has(item.id)) n.delete(item.id); else n.add(item.id); return n; });
  const toggleAll = () =>
    setSelected((s) => { const n = new Set(s); if (picked === items.length) items.forEach((i) => n.delete(i.id)); else items.forEach((i) => n.add(i.id)); return n; });
  const bulk = (action: string) => toast(t.bulk.toast(action, count), () => {});

  const actions = {
    onOpen: (i: FeedItem) => router.push(`/item/${i.id}`),
    onAssign: (i: FeedItem) => toast(t.itemToast.assign(i.title), () => {}),
    onMarkDone: (i: FeedItem) => toast(t.itemToast.markDone(i.title), () => {}),
    onSnooze: (i: FeedItem) => toast(t.itemToast.snooze(i.title), () => {}),
    onBookSlot: (i: FeedItem) => toast(t.itemToast.bookSlot(i.title)),
    onOpenSource: (i: FeedItem) => toast(t.itemToast.openIn(i.src, i.ref)),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Pinned: header, tabs, toolbar */}
      <div className="flex-none pr-4">
        <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
        <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        <div className="mt-3">
          <Tabs tabs={t.tabs} active={tab} onChange={(k) => { setTab(k); setSelected(new Set()); }} label={t.tabsLabel} />
        </div>
        <div className="flex flex-wrap items-center gap-3 py-3">
          <label className="flex cursor-pointer items-center gap-2 text-[14px]">
            <Checkbox
              checked={items.length > 0 && picked === items.length ? true : picked > 0 ? "mixed" : false}
              onChange={toggleAll}
              label={t.selectAll}
            />
            <span>{t.selectAll}</span>
          </label>
          <span aria-hidden className="h-5 w-px bg-line-strong" />
          {t.filters.map((f) => {
            const Icon = filterIcons[f.icon as keyof typeof filterIcons];
            return (
              <FilterChip key={f.key} icon={<Icon size={14} />} label={f.label} value={f.value} options={f.options} onPick={() => toast(t.filterToast)} />
            );
          })}
        </div>
      </div>

      {/* Card area: the only part that scrolls */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ScrollArea style={count > 0 ? { paddingBottom: barH + 16 + 24 } : undefined}>
          {items.length ? (
            <div role="tabpanel" className="grid grid-cols-1 gap-4 pt-1 lg:max-feed3:grid-cols-2 feed3:grid-cols-3">
              {items.map((item) => (
                <FeedCard key={item.id} item={item} selected={selected.has(item.id)} onSelect={toggle} {...actions} />
              ))}
            </div>
          ) : (
            <p role="tabpanel" className="pt-8 text-center text-[14px] text-text-2">
              {t.empty[tab as keyof typeof t.empty] ?? t.empty.default}
            </p>
          )}
        </ScrollArea>

        {count > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center px-4">
            <div
              ref={barRef}
              role="region"
              aria-label={t.bulk.selected(count)}
              className="bulk-up pointer-events-auto flex w-auto max-w-[720px] items-center gap-2 whitespace-nowrap rounded-card border border-line bg-white px-3 py-2.5 shadow-[0_8px_24px_rgba(28,22,18,.12)]"
            >
              <span className="mr-1 text-[14px] font-semibold">{t.bulk.selected(count)}</span>
              <Button variant="secondary" size="sm" onClick={() => setSelected(new Set())}>{t.bulk.clear}</Button>
              <span aria-hidden className="mx-1 h-5 w-px bg-line" />
              <Button variant="secondary" size="sm" onClick={() => bulk(t.bulk.snooze)}><BellSlash size={16} />{t.bulk.snooze}</Button>
              <Button variant="secondary" size="sm" onClick={() => bulk(t.bulk.assign)}><UserPlus size={16} />{t.bulk.assign}</Button>
              <Button variant="secondary" size="sm" onClick={() => bulk(t.bulk.markDone)}><CheckCircle size={16} />{t.bulk.markDone}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
