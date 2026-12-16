"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowsDownUp, BellSlash, CheckCircle, Funnel, Stack, User, UserPlus } from "@phosphor-icons/react";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { FeedCard } from "@/components/FeedCard";
import { FilterChip } from "@/components/FilterChip";
import { Tabs } from "@/components/Tabs";
import { SnoozeButton } from "@/components/SnoozeMenu";
import { useToast } from "@/components/Toast";
import { inTab, useItemActions, useWork, type TabKey } from "@/lib/work-store";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { feedPage as t, feedTabFromParam, feedTabHref } from "@/data/mock-data";

const offClass = "!cursor-not-allowed !border-line-strong !bg-white !text-[#8A7F73] hover:!bg-white hover:!text-[#8A7F73]";
const filterIcons = { source: Funnel, status: Stack, owner: User, sort: ArrowsDownUp };

// useSearchParams needs a Suspense boundary so the page can still be prerendered.
export default function Feed() {
  return (
    <Suspense fallback={null}>
      <FeedBody />
    </Suspense>
  );
}

function FeedBody() {
  const toast = useToast();
  const router = useRouter();
  const tab = feedTabFromParam(useSearchParams().get("tab")); // the URL is the source of truth for the open tab
  const setTab = (key: string) => router.replace(feedTabHref(key), { scroll: false });
  const work = useWork();
  const actions = useItemActions();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const items = work.items.filter((i) => inTab(i, tab as TabKey));
  const chosen = items.filter((i) => selected.has(i.id));
  const picked = chosen.length;
  const count = picked;
  const tabs = t.tabs.map((x) => ({ ...x, count: work.count(x.key as TabKey, x.count) }));

  const toggle = (item: { id: string }) =>
    setSelected((s) => { const n = new Set(s); if (n.has(item.id)) n.delete(item.id); else n.add(item.id); return n; });
  const toggleAll = () =>
    setSelected((s) => { const n = new Set(s); if (picked === items.length) items.forEach((i) => n.delete(i.id)); else items.forEach((i) => n.add(i.id)); return n; });
  // Bulk actions hit every selected card, then clear the selection.
  const ids = chosen.map((i) => i.id);
  const clear = () => setSelected(new Set());
  const bulkAssign = () => count > 0 && work.openAssign(ids, clear);
  const bulkDone = () => count > 0 && work.requestDone(ids, clear);
  const bulkSnooze = (option: string) => work.snooze(ids, option, clear);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Pinned: header, tabs, toolbar */}
      <div className="flex-none pr-4">
        <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
        <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        <div className="mt-3">
          <Tabs tabs={tabs} active={tab} onChange={(k) => { setTab(k); setSelected(new Set()); }} label={t.tabsLabel} />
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
          <div className="ml-auto flex items-center gap-2">
            {count > 0 ? (
              <>
                <span className="text-[13px] font-semibold text-espresso" aria-live="polite">{t.bulk.selected(count)}</span>
                <button
                  type="button"
                  onClick={clear}
                  className="cursor-pointer rounded-sm text-[13px] font-medium text-flame hover:text-flame-hover hover:underline"
                >
                  {t.bulk.clear}
                </button>
              </>
            ) : (
              <span className="text-[13px] text-[#5C5249]">{t.bulk.hint}</span>
            )}
            <SnoozeButton
              disabled={count === 0}
              title={count === 0 ? t.bulk.disabledTip : undefined}
              onPick={bulkSnooze}
              className={count === 0 ? offClass : ""}
            >
              <BellSlash size={16} />{t.bulk.snooze}
            </SnoozeButton>
            {[
              { label: t.bulk.assign, Icon: UserPlus, run: bulkAssign },
              { label: t.bulk.markDone, Icon: CheckCircle, run: bulkDone },
            ].map(({ label, Icon, run }) => (
              <Button
                key={label}
                variant="secondary"
                size="sm"
                aria-disabled={count === 0}
                title={count === 0 ? t.bulk.disabledTip : undefined}
                onClick={run}
                className={count === 0 ? offClass : ""}
              >
                <Icon size={16} />{label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Card area: the only part that scrolls */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ScrollArea>
          {items.length ? (
            <div role="tabpanel" className="grid grid-cols-1 gap-4 pt-1 lg:max-feed3:grid-cols-2 feed3:grid-cols-3">
              {items.map((item) => (
                <FeedCard key={item.id} item={item} selected={selected.has(item.id)} onSelect={toggle} {...actions} />
              ))}
            </div>
          ) : (
            <div role="tabpanel" className="flex flex-col items-center gap-3 pt-12 text-center">
              <h3 className="text-[16px] font-semibold">{t.emptyTitle}</h3>
              <p className="max-w-[420px] text-[14px] text-text-2">{t.empty[tab as keyof typeof t.empty] ?? t.empty.default}</p>
              {tab !== "priority" && (
                <Button variant="secondary" onClick={() => { setTab("priority"); clear(); }}>{t.backToPriority}</Button>
              )}
            </div>
          )}
        </ScrollArea>

      </div>
    </div>
  );
}
