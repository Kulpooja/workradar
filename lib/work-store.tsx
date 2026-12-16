"use client";
// One shared, in-memory store for the three manager actions (Assign, Mark Done, Snooze).
// Every page reads items and counts from here, so they always agree. Undo restores the exact previous state.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AssignDrawer } from "@/components/AssignDrawer";
import { useToast } from "@/components/Toast";
import {
  actionCopy, assignCopy, doneBanner, feed, feedPage, people, snoozeWhen,
  type FeedItem,
} from "@/data/mock-data";

export type Status = "open" | "done" | "snoozed";
export type WorkItem = FeedItem & { status: Status; baseChip: string };
export type TabKey = "priority" | "blocked" | "reviews" | "due" | "snoozed" | "done" | "assigned";

type Override = { status?: Status; when?: string; assignees?: string[]; before?: { status?: Status; when?: string } };
type Overrides = Record<string, Override | undefined>;

const isBlocked = (i: FeedItem) => i.chip.toLowerCase().startsWith("blocked");
const isReview = (i: FeedItem) => i.chip.toLowerCase().startsWith("in review");
const isDueToday = (i: FeedItem) => i.meta.some((m) => m.icon === "due" && m.value.startsWith("Today"));

/** Which items belong to which tab. Open items only, except Snoozed, Done and Assigned. */
const TAB_RULES: Record<TabKey, (i: WorkItem) => boolean> = {
  priority: (i) => i.status === "open",
  blocked: (i) => i.status === "open" && isBlocked({ chip: i.baseChip } as FeedItem),
  reviews: (i) => i.status === "open" && isReview({ chip: i.baseChip } as FeedItem),
  due: (i) => i.status === "open" && isDueToday(i),
  snoozed: (i) => i.status === "snoozed",
  done: (i) => i.status === "done",
  assigned: (i) => i.status !== "done",
};
export const inTab = (i: WorkItem, key: TabKey) => TAB_RULES[key](i);

const baseItems: WorkItem[] = feed.map((f) => ({ ...f, status: "open", baseChip: f.chip }));

function apply(f: FeedItem, o: Override | undefined): WorkItem {
  const status = o?.status ?? "open";
  const assignees = o?.assignees ?? f.assignees;
  const chip = status === "done" ? actionCopy.doneChip : status === "snoozed" ? actionCopy.snoozedChip(o?.when ?? "") : f.chip;
  return { ...f, chip, status, baseChip: f.chip, assignees, owner: assignees[0] ?? f.owner };
}

type Store = {
  items: WorkItem[];
  item: (id: string) => WorkItem | undefined;
  /** Count for a tab: the mock number, adjusted by what the manager has changed. */
  count: (key: TabKey, mockCount: number) => number;
  openCount: (personId: string) => number;
  markDone: (ids: string[], after?: () => void) => void;
  /** Put items back to the state they had before Mark Done. `quiet` skips the toast. */
  reopen: (ids: string[], quiet?: boolean) => void;
  snooze: (ids: string[], option: string, after?: () => void) => void;
  openAssign: (ids: string[], after?: () => void) => void;
};

const Ctx = createContext<Store | null>(null);

export function WorkProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [overrides, setOverrides] = useState<Overrides>({});
  const [assign, setAssign] = useState<{ ids: string[]; open: boolean; seq: number }>({ ids: [], open: false, seq: 0 });
  const afterAssign = useRef<(() => void) | undefined>(undefined);
  const live = useRef(overrides);
  useEffect(() => { live.current = overrides; }, [overrides]);

  const items = useMemo(() => feed.map((f) => apply(f, overrides[f.id])), [overrides]);

  const count = useCallback(
    (key: TabKey, mockCount: number) =>
      mockCount - baseItems.filter((i) => inTab(i, key)).length + items.filter((i) => inTab(i, key)).length,
    [items],
  );

  const openCount = useCallback(
    (personId: string) => {
      let n = people[personId]?.openCount ?? 0;
      for (const f of feed) {
        const was = f.assignees.includes(personId);
        const now = (overrides[f.id]?.assignees ?? f.assignees).includes(personId);
        if (now && !was) n += 1;
        if (was && !now) n -= 1;
      }
      return n;
    },
    [overrides],
  );

  /** Change some items, and give Undo the exact previous state of those same items. */
  const change = useCallback(
    (ids: string[], make: (id: string) => Override | undefined, message: string, after?: () => void) => {
      const prev: Overrides = {};
      ids.forEach((id) => { prev[id] = live.current[id]; });
      setOverrides((o) => { const n = { ...o }; ids.forEach((id) => { n[id] = make(id); }); return n; });
      after?.();
      toast(message, () => setOverrides((o) => ({ ...o, ...prev })));
    },
    [toast],
  );

  const markDone = useCallback(
    (ids: string[], after?: () => void) =>
      change(
        ids,
        (id) => {
          const cur = live.current[id];
          return { ...cur, status: "done", before: { status: cur?.status, when: cur?.when } };
        },
        actionCopy.doneToast(ids.length),
        after,
      ),
    [change],
  );

  const reopen = useCallback(
    (ids: string[], quiet?: boolean) => {
      const restore = (id: string, o: Override | undefined): Override | undefined =>
        o?.status === "done" ? { ...o, status: o.before?.status, when: o.before?.when, before: undefined } : o;
      if (quiet) {
        setOverrides((o) => { const n = { ...o }; ids.forEach((id) => { n[id] = restore(id, o[id]); }); return n; });
      } else {
        change(ids, (id) => restore(id, live.current[id]), doneBanner.reopenToast);
      }
    },
    [change],
  );

  const snooze = useCallback(
    (ids: string[], option: string, after?: () => void) => {
      const when = snoozeWhen(option);
      change(ids, (id) => ({ ...live.current[id], status: "snoozed", when }), actionCopy.snoozeToast(when, ids.length), after);
    },
    [change],
  );

  const openAssign = useCallback((ids: string[], after?: () => void) => {
    afterAssign.current = after;
    setAssign((a) => ({ ids, open: true, seq: a.seq + 1 }));
  }, []);

  const confirmAssign = (picks: string[]) => {
    const names = picks.map((id) => people[id].name);
    const message = assign.ids.length === 1 ? assignCopy.toast(names) : assignCopy.toastMany(assign.ids.length, names);
    setAssign((a) => ({ ...a, open: false }));
    change(assign.ids, (id) => ({ ...live.current[id], assignees: picks }), message, afterAssign.current);
  };

  const store: Store = {
    items, count, openCount, markDone, reopen, snooze, openAssign,
    item: (id) => items.find((i) => i.id === id),
  };

  return (
    <Ctx.Provider value={store}>
      {children}
      <AssignDrawer
        key={assign.seq}
        open={assign.open}
        targets={items.filter((i) => assign.ids.includes(i.id))}
        openCount={openCount}
        onClose={() => setAssign((a) => ({ ...a, open: false }))}
        onConfirm={confirmAssign}
      />
    </Ctx.Provider>
  );
}

// Outside the provider (the /dev test page) the store is empty and actions do nothing.
const EMPTY: Store = {
  items: baseItems, item: (id) => baseItems.find((i) => i.id === id), count: (_k, n) => n,
  openCount: (id) => people[id]?.openCount ?? 0, markDone: () => {}, reopen: () => {}, snooze: () => {}, openAssign: () => {},
};
export const useWork = () => useContext(Ctx) ?? EMPTY;

/** The item actions every card and page uses, so the three places behave the same. */
export function useItemActions() {
  const work = useWork();
  const router = useRouter();
  const toast = useToast();
  return {
    onOpen: (i: FeedItem) => router.push(`/item/${i.id}`),
    onAssign: (i: FeedItem) => work.openAssign([i.id]),
    onMarkDone: (i: FeedItem) => work.markDone([i.id]),
    onSnooze: (i: FeedItem, option: string) => work.snooze([i.id], option),
    onBookSlot: (i: FeedItem) => toast(feedPage.itemToast.bookSlot(i.title)),
    onOpenSource: (i: FeedItem) => toast(feedPage.itemToast.openIn(i.src, i.ref)),
  };
}
