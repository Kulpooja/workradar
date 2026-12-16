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
  actionCopy, assignCopy, defaultSettings, STORAGE_KEY, type AppSettings, assignedPage, assignedRows, doneBanner, feed, feedPage, itemDetails, logPage, people, snoozeWhen, subtaskCopy,
  type AssignedRow, type FeedItem, type LogEvent, type LogSeg,
} from "@/data/mock-data";

export type Subtask = { title: string; done: boolean; added?: boolean };
export type Status = "open" | "done" | "snoozed";
/** `blocked` is true while the item is Blocked and the manager has not unblocked it. */
export type WorkItem = FeedItem & { status: Status; baseChip: string; blocked: boolean };
export type TabKey = "priority" | "blocked" | "reviews" | "due" | "snoozed" | "done" | "assigned";

/** Changes the manager makes on the Assigned page (owner, due date, follow-up snooze, title, delete). */
type RowOv = { owner?: string; due?: string; followUp?: string; title?: string; deleted?: boolean };
/** An Assigned row with the shared store applied (done, snoozed, unblocked, reassigned). */
export type AssignedRowView = AssignedRow & { followUp?: string; href?: string };
const feedIds = new Set(feed.map((f) => f.id));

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
  /** Assigned page rows, live. */
  assignedRows: AssignedRowView[];
  /** Open the Assign drawer to create a new WorkRadar task. */
  openCreate: () => void;
  setRowDue: (id: string, due: string) => void;
  snoozeFollowUp: (id: string, option: string) => void;
  editRow: (id: string, title: string) => void;
  deleteRow: (id: string) => void;
  /** Items the manager has nudged today (in memory). */
  nudged: ReadonlySet<string>;
  setNudged: (id: string, on: boolean) => void;
  /** Everything the manager did in WorkRadar this session, newest first. */
  actionLog: LogEvent[];
  /** Log (or take back) the "Report sent" row. */
  logReport: (on: boolean) => void;
  /** Settings page choices (rules, notifications, AI). They are saved with everything else. */
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  /** Wipe every demo action and the saved copy in localStorage. */
  resetDemo: () => void;
};

const PRISTINE = JSON.stringify({ overrides: {}, rowOv: {}, created: [], subs: {}, nudged: [], actionLog: [], settings: defaultSettings });
const Ctx = createContext<Store | null>(null);

export function WorkProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [overrides, setOverrides] = useState<Overrides>({});
  const [assign, setAssign] = useState<{ ids: string[]; open: boolean; seq: number; create?: boolean }>({ ids: [], open: false, seq: 0 });
  const [rowOv, setRowOv] = useState<Record<string, RowOv | undefined>>({});
  const [created, setCreated] = useState<AssignedRow[]>([]);
  const newId = useRef(0);
  const [subs, setSubs] = useState<Record<string, Subtask[]>>({});
  const [confirm, setConfirm] = useState<{ ids: string[]; after?: () => void } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [nudged, setNudgedSet] = useState<ReadonlySet<string>>(new Set());
  const [actionLog, setActionLog] = useState<LogEvent[]>([]);
  const logSeq = useRef(0);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  // Load the saved copy once, after the first paint (so the server and browser render the same thing).
  // Anything missing or malformed is ignored.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const d = raw ? JSON.parse(raw) : null;
      if (d && typeof d === "object" && !Array.isArray(d)) {
        const isObj = (v: unknown): v is Record<string, never> => !!v && typeof v === "object" && !Array.isArray(v);
        const isArr = Array.isArray;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (isObj(d.overrides)) setOverrides(d.overrides);
        if (isObj(d.rowOv)) setRowOv(d.rowOv);
        if (isArr(d.created)) setCreated(d.created.filter((r: unknown) => isObj(r) && typeof (r as { id?: unknown }).id === "string"));
        if (isObj(d.subs)) setSubs(d.subs);
        if (isArr(d.nudged)) setNudgedSet(new Set(d.nudged.filter((x: unknown) => typeof x === "string")));
        if (isArr(d.actionLog)) setActionLog(d.actionLog.filter((e: unknown) => isObj(e) && typeof (e as { id?: unknown }).id === "string" && isArr((e as { segs?: unknown }).segs)));
        if (isObj(d.settings)) setSettings({ ...defaultSettings, ...d.settings, rules: { ...defaultSettings.rules, ...(isObj(d.settings.rules) ? d.settings.rules : {}) } });
        if (Number.isFinite(d.newId)) newId.current = d.newId;
        if (Number.isFinite(d.logSeq)) logSeq.current = d.logSeq;
      }
    } catch { /* bad or blocked storage: start fresh */ }
    setLoaded(true);
  }, []);
  /** The mock clock starts at 10:12 and moves with the session, so new rows sit above today's tool activity. */
  const stamp = () => {
    const t = 10 * 60 + 12 + Math.floor(performance.now() / 60000);
    return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  };
  const addLogs = useCallback((rows: { key: string; segs: LogSeg[]; ref: string }[]) => {
    if (!rows.length) return;
    const time = stamp();
    setActionLog((l) => [
      ...rows.map((r): LogEvent => ({ id: r.key, day: "today", time, who: "AS", src: "WorkRadar", segs: r.segs, ref: r.ref, note: logPage.by })),
      ...l.filter((e) => !rows.some((r) => r.key === e.id)),
    ]);
  }, []);
  const unlog = useCallback((keys: string[]) => setActionLog((l) => l.filter((e) => !keys.includes(e.id))), []);
  /** Link to an item by id. Feed items and Assigned rows both work. */
  const linkOf = (id: string): { seg: LogSeg; ref: string } => {
    const f = feed.find((x) => x.id === id);
    if (f) return { seg: { id, label: f.title }, ref: f.ref };
    const r = [...created, ...assignedRows].find((x) => x.id === id);
    return { seg: r?.title ?? id, ref: r?.src ?? "WorkRadar" };
  };
  const setNudged = useCallback(
    (id: string, on: boolean) => {
      setNudgedSet((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
      const key = `nudge-${id}`;
      if (!on) { unlog([key]); return; }
      const f = feed.find((x) => x.id === id);
      const row = f ? undefined : [...created, ...assignedRows].find((x) => x.id === id);
      const who = people[f?.owner ?? row?.owner ?? "AS"].name;
      const l = linkOf(id);
      addLogs([{ key, segs: [logPage.nudgedText(who), l.seg], ref: l.ref }]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addLogs, unlog, created],
  );
  // Save after every change. A pristine state removes the key, which is what Reset Demo Data relies on.
  useEffect(() => {
    if (!loaded) return;
    try {
      const data = { overrides, rowOv, created, subs, nudged: [...nudged], actionLog, settings };
      const pristine = JSON.stringify(data) === PRISTINE;
      if (pristine) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, newId: newId.current, logSeq: logSeq.current }));
    } catch { /* storage full or blocked: the app keeps working in memory */ }
  }, [loaded, overrides, rowOv, created, subs, nudged, actionLog, settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const resetDemo = useCallback(() => {
    setOverrides({}); setRowOv({}); setCreated([]); setSubs({}); setNudgedSet(new Set()); setActionLog([]); setSettings(defaultSettings);
    setConfirm(null); setHighlight(null); newId.current = 0; logSeq.current = 0;
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }, []);

  const router = useRouter();
  const path = usePathname();
  const afterAssign = useRef<(() => void) | undefined>(undefined);
  const live = useRef(overrides);
  useEffect(() => { live.current = overrides; }, [overrides]);
  const liveRows = useRef(rowOv);
  useEffect(() => { liveRows.current = rowOv; }, [rowOv]);

  const items = useMemo(() => feed.map((f) => apply(f, overrides[f.id])), [overrides]);

  const rows = useMemo<AssignedRowView[]>(
    () =>
      [...created, ...assignedRows]
        .filter((r) => !rowOv[r.id]?.deleted)
        .map((r) => {
          const ov = rowOv[r.id];
          const it = r.feedId ? items.find((i) => i.id === r.feedId) : undefined;
          const v: AssignedRowView = { ...r, owner: ov?.owner ?? it?.owner ?? r.owner, title: ov?.title ?? r.title, due: ov?.due ?? r.due, followUp: ov?.followUp };
          if (r.feedId) v.href = `/item/${r.feedId}`;
          if (it?.status === "done" && r.stage !== "done") Object.assign(v, { stage: "done", chip: actionCopy.doneChip, update: assignedPage.doneUpdate });
          else if (it?.status === "snoozed") v.chip = it.chip;
          else if (it && r.stage === "blocked" && !it.blocked) Object.assign(v, { stage: "in-progress", chip: actionCopy.unblockedChip });
          return v;
        }),
    [created, rowOv, items],
  );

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
      // Assigned rows that are not feed items change the owner's load too.
      for (const r of [...created, ...assignedRows]) {
        if (r.feedId) continue;
        const base = created.includes(r) ? undefined : r.owner;
        const ov = rowOv[r.id];
        const now = ov?.deleted ? undefined : ov?.owner ?? r.owner;
        if (base === personId && now !== personId) n -= 1;
        if (now === personId && base !== personId) n += 1;
      }
      return n;
    },
    [overrides, created, rowOv],
  );

  /** Change some items, and give Undo the exact previous state of those same items. */
  const change = useCallback(
    (ids: string[], make: (id: string) => Override | undefined, message: string, after?: () => void, logs?: { key: string; segs: LogSeg[]; ref: string }[]) => {
      const prev: Overrides = {};
      ids.forEach((id) => { prev[id] = live.current[id]; });
      setOverrides((o) => { const n = { ...o }; ids.forEach((id) => { n[id] = make(id); }); return n; });
      after?.();
      if (logs) addLogs(logs);
      toast(message, () => { setOverrides((o) => ({ ...o, ...prev })); if (logs) unlog(logs.map((l) => l.key)); });
    },
    [toast, addLogs, unlog],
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
        ids.map((id) => { const l = linkOf(id); return { key: `done-${id}-${++logSeq.current}`, segs: [logPage.doneText, l.seg, logPage.doneAfter], ref: l.ref }; }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      change(ids, (id) => ({ ...live.current[id], status: "snoozed", when }), actionCopy.snoozeToast(when, ids.length), after,
        ids.map((id) => { const l = linkOf(id); return { key: `snooze-${id}-${++logSeq.current}`, segs: [logPage.snoozedText, l.seg, logPage.snoozedAfter(when)], ref: l.ref }; }));
    },
    [change],
  );

  const unblock = useCallback(
    (ids: string[], message: string) => change(ids, (id) => ({ ...live.current[id], unblocked: true }), message, undefined,
      ids.map((id) => { const l = linkOf(id); return { key: `unblock-${id}-${++logSeq.current}`, segs: [logPage.unblockedText, l.seg], ref: l.ref }; })),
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

  /** Change one Assigned row. Undo puts the row back exactly. */
  const patchRow = useCallback(
    (id: string, patch: RowOv, message: string, onUndo?: () => void) => {
      const prev = liveRows.current[id];
      setRowOv((o) => ({ ...o, [id]: { ...o[id], ...patch } }));
      toast(message, () => { setRowOv((o) => ({ ...o, [id]: prev })); onUndo?.(); });
    },
    [toast],
  );
  const setRowDue = useCallback(
    (id: string, due: string) => {
      const title = rows.find((r) => r.id === id)?.title ?? "";
      patchRow(id, { due }, assignedPage.dueToast(title, due));
    },
    [patchRow, rows],
  );
  const snoozeFollowUp = useCallback(
    (id: string, option: string) => {
      const when = snoozeWhen(option);
      const l = linkOf(id);
      const key = `followup-${id}-${++logSeq.current}`;
      patchRow(id, { followUp: when }, assignedPage.followUpToast(when), () => unlog([key]));
      addLogs([{ key, segs: [logPage.followUpText, l.seg, logPage.snoozedAfter(when)], ref: l.ref }]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patchRow, addLogs, unlog],
  );
  const editRow = useCallback((id: string, title: string) => patchRow(id, { title }, assignedPage.editToast), [patchRow]);
  const deleteRow = useCallback((id: string) => patchRow(id, { deleted: true }, assignedPage.deleteToast), [patchRow]);

  const openCreate = useCallback(() => {
    afterAssign.current = undefined;
    setAssign((a) => ({ ids: [], open: true, seq: a.seq + 1, create: true }));
  }, []);

  const openAssign = useCallback((ids: string[], after?: () => void) => {
    afterAssign.current = after;
    setAssign((a) => ({ ids, open: true, seq: a.seq + 1, create: false }));
  }, []);

  const confirmAssign = (picks: string[], title: string) => {
    const names = picks.map((id) => people[id].name);
    if (assign.create) {
      const id = `new-${++newId.current}`;
      const row: AssignedRow = {
        id, src: "WorkRadar", title, owner: picks[0], assigned: assignedPage.newRow.assigned, due: assignedPage.noDue,
        stage: "not-started", chip: "Not started", progress: [0, 0], update: assignedPage.newRow.update, mine: true,
      };
      setAssign((a) => ({ ...a, open: false }));
      setCreated((c) => [row, ...c]);
      const key = `create-${id}`;
      addLogs([{ key, segs: [logPage.createdText(title, names[0])], ref: "WorkRadar" }]);
      toast(assignedPage.createToast(title, names[0]), () => { setCreated((c) => c.filter((r) => r.id !== id)); unlog([key]); });
      return;
    }
    if (assign.ids.every((id) => !feedIds.has(id))) {
      setAssign((a) => ({ ...a, open: false }));
      assign.ids.forEach((id) => {
        const l = linkOf(id);
        const key = `assign-${id}-${++logSeq.current}`;
        patchRow(id, { owner: picks[0] }, assignCopy.toast(names), () => unlog([key]));
        addLogs([{ key, segs: [...logPage.assigned(names).slice(0, 1), l.seg, logPage.assigned(names)[1]], ref: l.ref }]);
      });
      return;
    }
    const message = assign.ids.length === 1 ? assignCopy.toast(names) : assignCopy.toastMany(assign.ids.length, names);
    setAssign((a) => ({ ...a, open: false }));
    change(assign.ids, (id) => ({ ...live.current[id], assignees: picks }), message, afterAssign.current,
      assign.ids.map((id) => { const l = linkOf(id); return { key: `assign-${id}-${++logSeq.current}`, segs: [logPage.assigned(names)[0], l.seg, logPage.assigned(names)[1]], ref: l.ref }; }));
  };

  const confirmTitle = () => {
    if (!confirm) return "";
    const withOpen = confirm.ids.filter((id) => subtasks(id).some((t) => !t.done));
    if (confirm.ids.length === 1) { const all = subtasks(confirm.ids[0]); return subtaskCopy.confirmTitle(all.filter((t) => !t.done).length, all.length); }
    return subtaskCopy.confirmTitleMany(withOpen.length);
  };

  const store: Store = {
    assignedRows: rows, openCreate, setRowDue, snoozeFollowUp, editRow, deleteRow,
    items, count, openCount, markDone, requestDone, subtasks, toggleSubtask, addSubtask, highlight, reopen, snooze, openAssign, unblock, nudged, setNudged, actionLog, settings, updateSettings, resetDemo,
    logReport: (on) => { if (on) addLogs([{ key: "report", segs: [logPage.reportText], ref: "#leadership" }]); else unlog(["report"]); },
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
        create={assign.create}
        targets={[
          ...items.filter((i) => assign.ids.includes(i.id)),
          // Rows that are not feed items still need a target for the drawer (title and current owner).
          ...rows.filter((r) => !feedIds.has(r.id) && assign.ids.includes(r.id)).map((r) => ({ id: r.id, title: r.title, assignees: [r.owner] }) as unknown as FeedItem),
        ]}
        openCount={openCount}
        onClose={() => setAssign((a) => ({ ...a, open: false }))}
        onConfirm={confirmAssign}
      />
    </Ctx.Provider>
  );
}

// Outside the provider (the /dev test page) the store is empty and actions do nothing.
const EMPTY: Store = {
  assignedRows: [], openCreate: () => {}, setRowDue: () => {}, snoozeFollowUp: () => {}, editRow: () => {}, deleteRow: () => {},
  items: baseItems, item: (id) => baseItems.find((i) => i.id === id), count: (_k, n) => n,
  openCount: (id) => people[id]?.openCount ?? 0, markDone: () => {}, requestDone: () => {}, subtasks: () => [], toggleSubtask: () => {}, addSubtask: () => {}, highlight: null, reopen: () => {}, snooze: () => {}, openAssign: () => {}, unblock: () => {}, nudged: new Set(), setNudged: () => {}, actionLog: [], logReport: () => {}, settings: defaultSettings, updateSettings: () => {}, resetDemo: () => {},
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
