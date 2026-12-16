"use client";
// One shared, in-memory store for the three manager actions (Assign, Mark Done, Snooze).
// Every page reads items and counts from here, so they always agree. Undo restores the exact previous state.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { AssignDrawer } from "@/components/AssignDrawer";
import { useToast } from "@/components/Toast";
import {
  actionCopy, assignCopy, doneBanner, feed, feedPage, itemDetails, people, snoozeWhen, subtaskCopy,
  type FeedItem,
} from "@/data/mock-data";

export type Subtask = { title: string; done: boolean; added?: boolean };
export type Status = "open" | "done" | "snoozed";
/** `blocked` is true while the item is Blocked and the manager has not unblocked it. */
export type WorkItem = FeedItem & { status: Status; baseChip: string; blocked: boolean };
export type TabKey = "priority" | "blocked" | "reviews" | "due" | "snoozed" | "done" | "assigned";

type Override = { status?: Status; when?: string; assignees?: string[]; unblocked?: boolean; before?: { status?: Status; when?: string } };
type Overrides = Record<string, Override | undefined>;

const isBlocked = (i: FeedItem) => i.chip.toLowerCase().startsWith("blocked");
const isReview = (i: FeedItem) => i.chip.toLowerCase().startsWith("in review");
const isDueToday = (i: FeedItem) => i.meta.some((m) => m.icon === "due" && m.value.startsWith("Today"));

/** Which items belong to which tab. Open items only, except Snoozed, Done and Assigned. */
const TAB_RULES: Record<TabKey, (i: WorkItem) => boolean> = {
  priority: (i) => i.status === "open" && !isReview({ chip: i.baseChip } as FeedItem), // reviews have their own tab
  blocked: (i) => i.status === "open" && i.blocked,
  reviews: (i) => i.status === "open" && isReview({ chip: i.baseChip } as FeedItem),
  due: (i) => i.status === "open" && isDueToday(i),
  snoozed: (i) => i.status === "snoozed",
  done: (i) => i.status === "done",
  assigned: (i) => i.status !== "done",
};
const COUNTED: TabKey[] = ["priority", "blocked", "reviews", "due"];
export const inTab = (i: WorkItem, key: TabKey) => TAB_RULES[key](i);

const baseItems: WorkItem[] = feed.map((f) => ({ ...f, status: "open", baseChip: f.chip, blocked: isBlocked(f) }));

function apply(f: FeedItem, o: Override | undefined): WorkItem {
  const status = o?.status ?? "open";
  const assignees = o?.assignees ?? f.assignees;
  const blocked = isBlocked(f) && !o?.unblocked;
  const chip = status === "done" ? actionCopy.doneChip
    : status === "snoozed" ? actionCopy.snoozedChip(o?.when ?? "")
    : isBlocked(f) && o?.unblocked ? actionCopy.unblockedChip
    : f.chip;
  return { ...f, chip, status, baseChip: f.chip, blocked, assignees, owner: assignees[0] ?? f.owner };
}

type Store = {
  items: WorkItem[];
  item: (id: string) => WorkItem | undefined;
  /** Count for a tab. Priority, Blocked, Reviews and Due Today are counted straight from the items.
   *  Assigned, Snoozed and Done have history that is not in the mock feed, so they start from the mock number and follow the changes. */
  count: (key: TabKey, mockCount: number) => number;
  openCount: (personId: string) => number;
  markDone: (ids: string[], after?: () => void) => void;
  /** Mark Done with the soft check: asks first if any subtask is still open. */
  requestDone: (ids: string[], after?: () => void) => void;
  subtasks: (id: string) => Subtask[];
  toggleSubtask: (id: string, index: number) => void;
  addSubtask: (id: string, title: string) => void;
  /** Id of the item whose Subtasks card should flash right now. */
  highlight: string | null;
  /** Put items back to the state they had before Mark Done. `quiet` skips the toast. */
  reopen: (ids: string[], quiet?: boolean) => void;
  snooze: (ids: string[], option: string, after?: () => void) => void;
  openAssign: (ids: string[], after?: () => void) => void;
  /** Take items out of Blocked (for example after approving access). Undo puts them back. */
  unblock: (ids: string[], message: string) => void;
  /** Items the manager has nudged today (in memory). */
  nudged: ReadonlySet<string>;
  setNudged: (id: string, on: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

export function WorkProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [overrides, setOverrides] = useState<Overrides>({});
  const [assign, setAssign] = useState<{ ids: string[]; open: boolean; seq: number }>({ ids: [], open: false, seq: 0 });
  const [subs, setSubs] = useState<Record<string, Subtask[]>>({});
  const [confirm, setConfirm] = useState<{ ids: string[]; after?: () => void } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [nudged, setNudgedSet] = useState<ReadonlySet<string>>(new Set());
  const setNudged = useCallback(
    (id: string, on: boolean) => setNudgedSet((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; }),
    [],
  );
  const router = useRouter();
  const path = usePathname();
  const afterAssign = useRef<(() => void) | undefined>(undefined);
  const live = useRef(overrides);
  useEffect(() => { live.current = overrides; }, [overrides]);

  const items = useMemo(() => feed.map((f) => apply(f, overrides[f.id])), [overrides]);

  const count = useCallback(
    (key: TabKey, mockCount: number) => {
      const now = items.filter((i) => inTab(i, key)).length;
      return COUNTED.includes(key) ? now : mockCount - baseItems.filter((i) => inTab(i, key)).length + now;
    },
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

  const unblock = useCallback(
    (ids: string[], message: string) => change(ids, (id) => ({ ...live.current[id], unblocked: true }), message),
    [change],
  );

  const subtasks = useCallback(
    (id: string): Subtask[] => subs[id] ?? itemDetails[id]?.subtasks ?? [],
    [subs],
  );
  const toggleSubtask = (id: string, index: number) =>
    setSubs((s) => ({ ...s, [id]: subtasks(id).map((t, i) => (i === index ? { ...t, done: !t.done } : t)) }));
  const addSubtask = (id: string, title: string) =>
    setSubs((s) => ({ ...s, [id]: [...subtasks(id), { title, done: false, added: true }] }));

  const requestDone = (ids: string[], after?: () => void) => {
    if (ids.some((id) => subtasks(id).some((t) => !t.done))) setConfirm({ ids, after });
    else markDone(ids, after);
  };
  const reviewSubtasks = () => {
    const id = confirm?.ids.find((i) => subtasks(i).some((t) => !t.done));
    setConfirm(null);
    if (!id) return;
    if (path !== `/item/${id}`) router.push(`/item/${id}`);
    setHighlight(id);
    setTimeout(() => setHighlight(null), 1800);
  };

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

  const confirmTitle = () => {
    if (!confirm) return "";
    const withOpen = confirm.ids.filter((id) => subtasks(id).some((t) => !t.done));
    if (confirm.ids.length === 1) { const all = subtasks(confirm.ids[0]); return subtaskCopy.confirmTitle(all.filter((t) => !t.done).length, all.length); }
    return subtaskCopy.confirmTitleMany(withOpen.length);
  };

  const store: Store = {
    items, count, openCount, markDone, requestDone, subtasks, toggleSubtask, addSubtask, highlight, reopen, snooze, openAssign, unblock, nudged, setNudged,
    item: (id) => items.find((i) => i.id === id),
  };

  return (
    <Ctx.Provider value={store}>
      {children}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirmTitle()} titleId="done-check-title">
        <ul className="mt-3 space-y-1.5 text-[14px]">
          {confirm?.ids.length === 1
            ? subtasks(confirm.ids[0]).filter((t) => !t.done).map((t, i) => (
                <li key={t.title + i} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-text-3" />{t.title}</li>
              ))
            : confirm?.ids.filter((id) => subtasks(id).some((t) => !t.done)).map((id) => {
                const all = subtasks(id);
                return <li key={id}>{subtaskCopy.confirmOpenLine(items.find((i) => i.id === id)?.title ?? id, all.filter((t) => !t.done).length, all.length)}</li>;
              })}
        </ul>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={reviewSubtasks}>{subtaskCopy.review}</Button>
          <Button onClick={() => { const c = confirm; setConfirm(null); if (c) markDone(c.ids, c.after); }}>{subtaskCopy.doneAnyway}</Button>
        </div>
      </Modal>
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
  openCount: (id) => people[id]?.openCount ?? 0, markDone: () => {}, requestDone: () => {}, subtasks: () => [], toggleSubtask: () => {}, addSubtask: () => {}, highlight: null, reopen: () => {}, snooze: () => {}, openAssign: () => {}, unblock: () => {}, nudged: new Set(), setNudged: () => {},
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
    onMarkDone: (i: FeedItem) => work.requestDone([i.id]),
    onSnooze: (i: FeedItem, option: string) => work.snooze([i.id], option),
    onBookSlot: (i: FeedItem) => toast(feedPage.itemToast.bookSlot(i.title)),
    onOpenSource: (i: FeedItem) => toast(feedPage.itemToast.openIn(i.src, i.ref)),
  };
}
