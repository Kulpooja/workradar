"use client";
// One shared, in-memory store for the three manager actions (Assign, Mark Done, Snooze).
// Every page reads items and counts from here, so they always agree. Undo restores the exact previous state.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, Suspense, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import type { ToastAction } from "@/components/Toast";
import { Modal } from "@/components/Modal";
import { AssignDrawer } from "@/components/AssignDrawer";
import { BookSlotDrawer } from "@/components/BookSlotDrawer";
import { CreateTaskDrawer, type CreateIn, type NewTaskValues } from "@/components/CreateTaskDrawer";
import { useToast } from "@/components/Toast";
import { demoNow } from "@/lib/demo-clock";
import { nudgeLimits } from "@/lib/ai-cache";
import {
  actionCopy, ARRIVE_AFTER_MS, BOOKING_UNDO_MS, blockedInfo, blockedPage, bookCopy, bookingData, type Booking, arrivingNotif, assignCopy, notifications, notificationsCopy, type Notif, createTaskCopy, fromSection, itemHref, defaultSettings, dueLabels, me, stages, teamProgress, STORAGE_KEY, type AppSettings, assignedPage, assignedRows, doneBanner, feed, feedPage, itemDetails, itemPage, logPage, people, snoozeWhen, subtaskCopy,
  type AssignedRow, type FeedItem, type LogEvent, type LogSeg, type StageCounts, type StageKey,
} from "@/data/mock-data";

export type Subtask = { title: string; done: boolean; added?: boolean };
export type Status = "open" | "done" | "snoozed";
/** `blocked` is true while the item is Blocked and the manager has not unblocked it. */
export type WorkItem = FeedItem & { status: Status; baseChip: string; blocked: boolean; doneAt?: string };
export type TabKey = "priority" | "blocked" | "reviews" | "due" | "snoozed" | "done" | "assigned";

/** Changes the manager makes on the Assigned page (owner, due date, follow-up snooze, title, delete). */
type RowOv = { owner?: string; due?: string; followUp?: string; title?: string; deleted?: boolean };
/** An Assigned row with the shared store applied (done, snoozed, unblocked, reassigned). */
export type AssignedRowView = AssignedRow & { followUp?: string; href?: string };

/** A task made with Create Task. It shows up in To Do (as a feed item) and in Assigned (as a row). */
export type CreatedTask = { id: string; title: string; description: string; createIn: CreateIn; assignees: string[]; due: string; urgent: boolean; createdAt: string };
function taskItem(t: CreatedTask, title: string, progress: [number, number]): FeedItem {
  const due = t.due ? dueLabels(t.due) : undefined;
  const c = createTaskCopy;
  return {
    id: t.id, src: "WorkRadar", ref: "WorkRadar", title,
    chip: t.urgent ? (due?.today ? c.chipUrgentToday : c.chipUrgent) : c.chipNormal,
    meta: [{ icon: "stage", label: "Stage", value: c.stage }, { icon: "due", label: "Due", value: due?.full ?? c.noDue }],
    owner: t.assignees[0], assignees: t.assignees, progress, comments: 0,
    why: { reason: c.reason, rule: c.rule, source: "WorkRadar" },
  };
}

type Override = { status?: Status; when?: string; doneAt?: string; assignees?: string[]; unblocked?: boolean; before?: { status?: Status; when?: string } };
type Overrides = Record<string, Override | undefined>;
/** A notification the manager has acted on: the line that replaces its buttons, and what Undo must put back. */
export type NotifDone = { text: string; kind: string; item?: string; prev?: Override | null };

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
  return { ...f, chip, status, baseChip: f.chip, blocked, assignees, doneAt: status === "done" ? o?.doneAt : undefined, owner: assignees[0] ?? f.owner };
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
  /** Assigned rows to flash with a soft background right now (after "View in Assigned"). */
  flash: string[];
  /** Go to Assigned and flash these rows. */
  viewInAssigned: (ids: string[]) => void;
  /** Live Team Progress rows: the mock counts plus the effect of every reassignment and new task. */
  teamRows: { id: string; role: string; counts: StageCounts }[];
  /** Put items back to the state they had before Mark Done. `quiet` skips the toast. */
  reopen: (ids: string[], quiet?: boolean) => void;
  snooze: (ids: string[], option: string, after?: () => void) => void;
  openAssign: (ids: string[], after?: () => void) => void;
  /** Take items out of Blocked (for example after approving access). Undo puts them back. */
  unblock: (ids: string[], message: string) => void;
  /** Assigned page rows, live. */
  assignedRows: AssignedRowView[];
  /** Open the Assign drawer to create a new WorkRadar task (Assigned page). */
  openCreate: () => void;
  /** Open the Create Task drawer (top-bar button). */
  openCreateTask: () => void;
  /** A task made with Create Task, with its description and details. */
  task: (id: string) => CreatedTask | undefined;
  /** False until the saved copy has been read, so a page for a saved task does not say "not found" too early. */
  ready: boolean;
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
  /** Notifications (bell). Unread ones show the orange dot; acting on one marks it read. */
  /** Every notification, newest first (includes the one that arrives after 20 seconds). */
  notifs: Notif[];
  unreadCount: number;
  isUnread: (id: string) => boolean;
  notifDone: Record<string, NotifDone | undefined>;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Run a notification button (Approve Access, Sign Off, Approve, Nudge, Reply). Undo is on the done line and the toast. */
  runNotif: (n: Notif, actionKey: string, reply?: string) => void;
  undoNotif: (id: string) => void;
  /** Unblock-slot meetings booked from Book 15-Min Slot, by item id. */
  bookings: Record<string, Booking | undefined>;
  /** Open the Book Unblock Slot drawer for an item. */
  openBook: (id: string) => void;
  /** Wipe every demo action and the saved copy in localStorage. */
  resetDemo: () => void;
};

const PRISTINE = JSON.stringify({ overrides: {}, rowOv: {}, created: [], tasks: [], subs: {}, nudged: [], actionLog: [], settings: defaultSettings, notifRead: [], notifDone: {}, notifArrived: false, bookings: {} });
const Ctx = createContext<Store | null>(null);

export function WorkProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [overrides, setOverrides] = useState<Overrides>({});
  const [assign, setAssign] = useState<{ ids: string[]; open: boolean; seq: number; create?: boolean }>({ ids: [], open: false, seq: 0 });
  const [rowOv, setRowOv] = useState<Record<string, RowOv | undefined>>({});
  const [created, setCreated] = useState<AssignedRow[]>([]);
  const [tasks, setTasks] = useState<CreatedTask[]>([]);
  const [createTask, setCreateTask] = useState({ open: false, seq: 0 });
  const newId = useRef(0);
  const [subs, setSubs] = useState<Record<string, Subtask[]>>({});
  const [confirm, setConfirm] = useState<{ ids: string[]; after?: () => void } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [flash, setFlash] = useState<string[]>([]);
  const [nudged, setNudgedSet] = useState<ReadonlySet<string>>(new Set());
  const [actionLog, setActionLog] = useState<LogEvent[]>([]);
  const logSeq = useRef(0);
  const tasksLive = useRef(tasks);
  useEffect(() => { tasksLive.current = tasks; }, [tasks]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [notifRead, setNotifRead] = useState<ReadonlySet<string>>(new Set());
  const [notifDone, setNotifDone] = useState<Record<string, NotifDone | undefined>>({});
  const [notifArrived, setNotifArrived] = useState(false);
  const [bookings, setBookings] = useState<Record<string, Booking | undefined>>({});
  const [book, setBook] = useState<{ id: string | null; open: boolean; seq: number }>({ id: null, open: false, seq: 0 });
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
        if (isArr(d.tasks)) setTasks(d.tasks.filter((t: Partial<CreatedTask> | null) => !!t && typeof t.id === "string" && typeof t.title === "string" && isArr(t.assignees) && t.assignees.length > 0));
        if (isObj(d.subs)) setSubs(d.subs);
        if (isArr(d.nudged)) setNudgedSet(new Set(d.nudged.filter((x: unknown) => typeof x === "string")));
        if (isArr(d.actionLog)) setActionLog(d.actionLog.filter((e: unknown) => isObj(e) && typeof (e as { id?: unknown }).id === "string" && isArr((e as { segs?: unknown }).segs)));
        if (isObj(d.settings)) setSettings({ ...defaultSettings, ...d.settings, rules: { ...defaultSettings.rules, ...(isObj(d.settings.rules) ? d.settings.rules : {}) } });
        if (isArr(d.notifRead)) setNotifRead(new Set(d.notifRead.filter((x: unknown) => typeof x === "string")));
        if (isObj(d.notifDone)) setNotifDone(d.notifDone);
        if (d.notifArrived === true) setNotifArrived(true);
        if (isObj(d.bookings)) setBookings(d.bookings);
        if (Number.isFinite(d.newId)) newId.current = d.newId;
        if (Number.isFinite(d.logSeq)) logSeq.current = d.logSeq;
      }
    } catch { /* bad or blocked storage: start fresh */ }
    setLoaded(true);
  }, []);
  const addLogs = useCallback((rows: { key: string; segs: LogSeg[]; ref: string; item?: string; what?: string }[]) => {
    if (!rows.length) return;
    const time = demoNow().time; // the demo clock, never the computer clock
    setActionLog((l) => [
      ...rows.map((r): LogEvent => ({ id: r.key, day: "today", time, who: "AS", src: "WorkRadar", segs: r.segs, ref: r.ref, item: r.item, what: r.what })),
      ...l.filter((e) => !rows.some((r) => r.key === e.id)),
    ]);
  }, []);
  const unlog = useCallback((keys: string[]) => setActionLog((l) => l.filter((e) => !keys.includes(e.id))), []);
  /** Link to an item by id. Feed items and Assigned rows both work. */
  const linkOf = (id: string): { seg: LogSeg; ref: string } => {
    const f = feed.find((x) => x.id === id);
    if (f) return { seg: { id, label: f.title }, ref: f.ref };
    const tk = tasksLive.current.find((x) => x.id === id);
    if (tk) return { seg: { id, label: tk.title }, ref: "WorkRadar" };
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
      const data = { overrides, rowOv, created, tasks, subs, nudged: [...nudged], actionLog, settings, notifRead: [...notifRead], notifDone, notifArrived, bookings };
      const pristine = JSON.stringify(data) === PRISTINE;
      if (pristine) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, newId: newId.current, logSeq: logSeq.current }));
    } catch { /* storage full or blocked: the app keeps working in memory */ }
  }, [loaded, overrides, rowOv, created, tasks, subs, nudged, actionLog, settings, notifRead, notifDone, notifArrived, bookings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const resetDemo = useCallback(() => {
    setOverrides({}); setRowOv({}); setCreated([]); setTasks([]); setCreateTask((c) => ({ ...c, open: false })); setSubs({}); setNudgedSet(new Set()); setActionLog([]); setSettings(defaultSettings); setNotifRead(new Set()); setNotifDone({}); setNotifArrived(false); setBookings({}); setBook((b) => ({ ...b, open: false }));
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

  // Tasks made with Create Task come first (newest on top), then the mock feed. Subtasks drive their progress.
  const taskFeed = useMemo(
    () => tasks.filter((t) => !rowOv[t.id]?.deleted).map((t) => {
      const list = subs[t.id] ?? [];
      return taskItem(t, rowOv[t.id]?.title ?? t.title, [list.filter((x) => x.done).length, list.length]);
    }),
    [tasks, rowOv, subs],
  );
  const items = useMemo(() => [...taskFeed, ...feed].map((f) => apply(f, overrides[f.id])), [taskFeed, overrides]);
  const isItem = (id: string) => items.some((i) => i.id === id);

  const taskRows = useMemo<AssignedRow[]>(
    () => taskFeed.map((f) => {
      const t = tasks.find((x) => x.id === f.id)!;
      return {
        id: f.id, feedId: f.id, src: "WorkRadar", title: f.title, owner: t.assignees[0], assigned: assignedPage.newRow.assigned,
        due: t.due ? dueLabels(t.due).short : assignedPage.noDue, stage: "not-started", chip: createTaskCopy.chipNormal,
        progress: f.progress, update: assignedPage.newRow.update, mine: true,
      };
    }),
    [taskFeed, tasks],
  );

  const rows = useMemo<AssignedRowView[]>(
    () =>
      [...taskRows, ...created, ...assignedRows]
        .filter((r) => !rowOv[r.id]?.deleted)
        .map((r) => {
          const ov = rowOv[r.id];
          const it = r.feedId ? items.find((i) => i.id === r.feedId) : undefined;
          const v: AssignedRowView = { ...r, owner: ov?.owner ?? it?.owner ?? r.owner, title: ov?.title ?? r.title, due: ov?.due ?? r.due, followUp: ov?.followUp };
          if (r.feedId) v.href = itemHref(r.feedId, "assigned");
          if (it?.status === "done" && r.stage !== "done") Object.assign(v, { stage: "done", chip: actionCopy.doneChip, update: assignedPage.doneUpdate });
          else if (it?.status === "snoozed") v.chip = it.chip;
          else if (it && r.stage === "blocked" && !it.blocked) Object.assign(v, { stage: "in-progress", chip: actionCopy.unblockedChip });
          return v;
        }),
    [taskRows, created, rowOv, items],
  );

  // Feed items that were assigned in the drawer but have no Assigned row yet get one, so "View in Assigned" always has a row to show.
  const rowsWithAssigned = useMemo<AssignedRowView[]>(() => {
    const have = new Set(rows.map((r) => r.feedId ?? r.id));
    const extra = items
      .filter((i) => overrides[i.id]?.assignees && !have.has(i.id) && !rowOv[i.id]?.deleted)
      .map((i): AssignedRowView => {
        const stage = isBlocked({ chip: i.baseChip } as FeedItem) ? "blocked" : isReview({ chip: i.baseChip } as FeedItem) ? "in-review"
          : i.meta.some((m) => m.label === "Stage" && m.value.toLowerCase() === "in progress") ? "in-progress" : "not-started";
        const due = i.meta.find((m) => m.icon === "due")?.value ?? "";
        return {
          id: i.id, feedId: i.id, src: i.src, title: i.title, owner: i.owner, assigned: assignedPage.newRow.assigned,
          due: due.startsWith("Today") ? assignedPage.today : due.replace(/ \d{4}$/, "") || assignedPage.noDue,
          stage, chip: i.chip, progress: i.progress, update: assignedPage.assignedUpdate, href: itemHref(i.id, "assigned"),
        };
      });
    return [...extra, ...rows];
  }, [rows, items, overrides, rowOv]);

  const teamRows = useMemo(() => {
    const stageOf = (i: WorkItem): StageKey =>
      isBlocked({ chip: i.baseChip } as FeedItem) ? "blocked" : isReview({ chip: i.baseChip } as FeedItem) ? "review"
      : i.meta.some((m) => m.label === "Stage" && m.value.toLowerCase() === "in progress") ? "progress" : "notStarted";
    const delta: Record<string, StageCounts> = {};
    const bump = (p: string, k: StageKey, n: number) => { (delta[p] ??= {})[k] = (delta[p][k] ?? 0) + n; };
    for (const i of items) {
      const base = feed.find((f) => f.id === i.id)?.assignees ?? []; // tasks made with Create Task start with nobody
      const k = stageOf(i);
      base.filter((p) => !i.assignees.includes(p)).forEach((p) => bump(p, k, -1));
      i.assignees.filter((p) => !base.includes(p)).forEach((p) => bump(p, k, 1));
    }
    const apply = (c: StageCounts, d: StageCounts = {}): StageCounts =>
      Object.fromEntries(stages.map((s) => [s.key, Math.max(0, (c[s.key] ?? 0) + (d[s.key] ?? 0))]).filter(([, n]) => n)) as StageCounts;
    const known = new Set(teamProgress.rows.map((r) => r.id));
    const extra = Object.keys(delta).filter((p) => !known.has(p) && p !== me.id)
      .map((p) => ({ id: p, role: people[p].role.replace(" Engineer", ""), counts: apply({}, delta[p]) }))
      .filter((r) => Object.keys(r.counts).length);
    return [...teamProgress.rows.map((r) => ({ ...r, counts: apply(r.counts, delta[r.id]) })), ...extra];
  }, [items]);

  const viewInAssigned = useCallback((ids: string[]) => {
    router.push("/assigned");
    setFlash(ids);
    setTimeout(() => setFlash([]), 2000);
  }, [router]);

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
      // Tasks made with Create Task add to the people they are assigned to.
      for (const t of tasks) if (!rowOv[t.id]?.deleted && (overrides[t.id]?.assignees ?? t.assignees).includes(personId)) n += 1;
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
    [overrides, created, tasks, rowOv],
  );

  /** Change some items, and give Undo the exact previous state of those same items. */
  const change = useCallback(
    (ids: string[], make: (id: string) => Override | undefined, message: string, after?: () => void, logs?: { key: string; segs: LogSeg[]; ref: string; item?: string; what?: string }[], action?: ToastAction) => {
      const prev: Overrides = {};
      ids.forEach((id) => { prev[id] = live.current[id]; });
      setOverrides((o) => { const n = { ...o }; ids.forEach((id) => { n[id] = make(id); }); return n; });
      after?.();
      if (logs) addLogs(logs);
      toast(message, () => { setOverrides((o) => ({ ...o, ...prev })); if (logs) unlog(logs.map((l) => l.key)); }, action);
    },
    [toast, addLogs, unlog],
  );

  const markDone = useCallback(
    (ids: string[], after?: () => void) =>
      change(
        ids,
        (id) => {
          const cur = live.current[id];
          return { ...cur, status: "done", doneAt: demoNow().stamp, before: { status: cur?.status, when: cur?.when } };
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [change],
  );

  const unblock = useCallback(
    (ids: string[], message: string) => change(ids, (id) => ({ ...live.current[id], unblocked: true }), message, undefined,
      ids.map((id) => { const l = linkOf(id); return { key: `unblock-${id}-${++logSeq.current}`, segs: [logPage.unblockedText, l.seg], ref: l.ref }; })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [change],
  );

  // ----- Notifications -----
  const notifs = useMemo(() => (notifArrived ? [arrivingNotif, ...notifications] : notifications), [notifArrived]);
  // One new notification, 20 seconds after page load. Once it has arrived it stays (saved with everything else).
  useEffect(() => {
    if (!loaded || notifArrived) return;
    const t = setTimeout(() => setNotifArrived(true), ARRIVE_AFTER_MS);
    return () => clearTimeout(t);
  }, [loaded, notifArrived]);
  const isUnread = useCallback((id: string) => !!notifs.find((n) => n.id === id)?.unread && !notifRead.has(id) && !notifDone[id], [notifs, notifRead, notifDone]);
  const unreadCount = notifs.filter((n) => isUnread(n.id)).length;
  const markRead = useCallback((id: string) => setNotifRead((s) => (s.has(id) ? s : new Set(s).add(id))), []);
  const markAllRead = useCallback(() => {
    if (!notifs.some((n) => isUnread(n.id))) return;
    const prev = notifRead;
    setNotifRead(new Set(notifs.map((n) => n.id)));
    toast(notificationsCopy.markAllToast, () => setNotifRead(prev));
  }, [notifs, isUnread, notifRead, toast]);

  const undoNotif = useCallback((id: string) => {
    const d = notifDone[id];
    if (!d) return;
    if (d.kind === "nudge" && d.item) setNudged(d.item, false);
    if (d.prev !== undefined && d.item) {
      const item = d.item;
      const prev = d.prev;
      setOverrides((o) => { const n = { ...o }; if (prev) n[item] = prev; else delete n[item]; return n; });
    }
    unlog([`notif-${id}`]);
    setNotifDone((m) => { const n = { ...m }; delete n[id]; return n; });
  }, [notifDone, setNudged, unlog]);

  const runNotif = useCallback((n: Notif, actionKey: string, reply?: string) => {
    const a = n.actions.find((x) => x.key === actionKey);
    if (!a || a.kind === "open") return;
    const item = n.item;
    const text = a.done ?? "";
    let prev: Override | null | undefined;
    const logKey = `notif-${n.id}`;
    if (a.kind === "nudge") {
      if (!item) return;
      if (nudged.has(item)) { toast(nudgeLimits.already_nudged); return; }
      setNudged(item, true);
    } else if (a.kind === "approve-access" && item) {
      prev = live.current[item] ?? null;
      setOverrides((o) => ({ ...o, [item]: { ...o[item], unblocked: true } }));
      const l = linkOf(item);
      addLogs([{ key: logKey, segs: [logPage.accessText, l.seg], ref: l.ref }]);
    } else if ((a.kind === "sign-off" || a.kind === "approve-pr") && item) {
      const cur = live.current[item];
      prev = cur ?? null;
      setOverrides((o) => ({ ...o, [item]: { ...o[item], status: "done", doneAt: demoNow().stamp, before: { status: cur?.status, when: cur?.when } } }));
      const l = linkOf(item);
      addLogs([{ key: logKey, segs: [a.kind === "sign-off" ? logPage.signedOffText : logPage.approvedText, l.seg], ref: l.ref }]);
    } else if (a.kind === "reply" && !reply?.trim()) return;
    setNotifDone((m) => ({ ...m, [n.id]: { text, kind: a.kind, item, prev } }));
    markRead(n.id);
    toast(a.kind === "reply" ? notificationsCopy.replyToast : text, () => undoNotif(n.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudged, toast, setNudged, addLogs, markRead, undoNotif]);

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
    if (path !== `/item/${id}`) router.push(itemHref(id, fromSection(path)));
    setHighlight(id);
    setTimeout(() => setHighlight(null), 1800);
  };

  /** Change one Assigned row. Undo puts the row back exactly. */
  const patchRow = useCallback(
    (id: string, patch: RowOv, message: string, onUndo?: () => void, action?: ToastAction) => {
      const prev = liveRows.current[id];
      setRowOv((o) => ({ ...o, [id]: { ...o[id], ...patch } }));
      toast(message, () => { setRowOv((o) => ({ ...o, [id]: prev })); onUndo?.(); }, action);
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

  const openCreateTask = useCallback(() => setCreateTask((c) => ({ open: true, seq: c.seq + 1 })), []);

  const createTaskNow = (v: NewTaskValues) => {
    const id = `task-${++newId.current}`;
    const task: CreatedTask = {
      id, title: v.title, description: v.description, createIn: v.createIn, due: v.due, urgent: v.urgent,
      assignees: v.picks.length ? v.picks : [me.id], // nobody picked: you own it
      createdAt: demoNow().time,
    };
    setCreateTask((c) => ({ ...c, open: false }));
    setTasks((t) => [task, ...t]);
    const key = `create-${id}`;
    addLogs([{ key, segs: [logPage.createdTask, { id, label: v.title }], ref: "WorkRadar" }]);
    toast(
      createTaskCopy.created,
      () => {
        setTasks((t) => t.filter((x) => x.id !== id));
        setOverrides((o) => { const n = { ...o }; delete n[id]; return n; });
        setSubs((x) => { const n = { ...x }; delete n[id]; return n; });
        unlog([key]);
      },
      { label: createTaskCopy.open, onClick: () => router.push(itemHref(id, fromSection(path))) },
    );
  };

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
    // Activity line for Item Details: who is Owner now, and who was taken off.
    const what = (id: string) => {
      const was = items.find((i) => i.id === id)?.assignees ?? [];
      const gone = was.filter((p) => !picks.includes(p)).map((p) => people[p].name);
      return itemPage.assignedLine(names) + (gone.length ? ` · removed ${gone.join(", ")}` : "");
    };
    const view: ToastAction = { label: assignCopy.viewInAssigned, onClick: () => viewInAssigned(assign.ids) };
    if (assign.ids.every((id) => !isItem(id))) {
      setAssign((a) => ({ ...a, open: false }));
      assign.ids.forEach((id) => {
        const l = linkOf(id);
        const key = `assign-${id}-${++logSeq.current}`;
        patchRow(id, { owner: picks[0] }, assignCopy.toast(names), () => unlog([key]), { label: assignCopy.viewInAssigned, onClick: () => viewInAssigned([id]) });
        addLogs([{ key, segs: [...logPage.assigned(names).slice(0, 1), l.seg, logPage.assigned(names)[1]], ref: l.ref }]);
      });
      return;
    }
    const message = assign.ids.length === 1 ? assignCopy.toast(names) : assignCopy.toastMany(assign.ids.length, names);
    setAssign((a) => ({ ...a, open: false }));
    change(assign.ids, (id) => ({ ...live.current[id], assignees: picks }), message, afterAssign.current,
      assign.ids.map((id) => { const l = linkOf(id); return { key: `assign-${id}-${++logSeq.current}`, segs: [logPage.assigned(names)[0], l.seg, logPage.assigned(names)[1]], ref: l.ref, item: id, what: what(id) }; }),
      view);
  };

  const confirmTitle = () => {
    if (!confirm) return "";
    const withOpen = confirm.ids.filter((id) => subtasks(id).some((t) => !t.done));
    if (confirm.ids.length === 1) { const all = subtasks(confirm.ids[0]); return subtaskCopy.confirmTitle(all.filter((t) => !t.done).length, all.length); }
    return subtaskCopy.confirmTitleMany(withOpen.length);
  };

  // ----- Book Unblock Slot -----
  // One Logs row per booked item (key book-<id>); it follows the booking, a reschedule, a cancel and every Undo.
  const logBooking = (id: string, b: Booking | null, cancelled?: Booking) => {
    const l = linkOf(id);
    const names = b ? b.attendees.map((a) => people[a].name) : [];
    if (b) addLogs([{ key: `book-${id}`, segs: [bookCopy.logText(b, names), l.seg], ref: l.ref, item: id, what: bookCopy.whatLine(b) }]);
    else if (cancelled) addLogs([{ key: `book-${id}`, segs: [bookCopy.cancelLogText(cancelled), l.seg], ref: l.ref }]);
    else unlog([`book-${id}`]);
  };
  const putBooking = (id: string, b: Booking | undefined) => setBookings((m) => { const n = { ...m }; if (b) n[id] = b; else delete n[id]; return n; });
  const openBook = (id: string) => setBook((x) => ({ id, open: true, seq: x.seq + 1 }));
  const sendBooking = (id: string, b: Booking) => {
    const prev = bookings[id];
    putBooking(id, b);
    setBook((x) => ({ ...x, open: false }));
    logBooking(id, b);
    toast(prev ? bookCopy.rescheduleToast(b) : bookCopy.toast(b), () => {
      if (Date.now() - b.bookedAt > BOOKING_UNDO_MS) return; // Undo is valid for 10 minutes
      putBooking(id, prev);
      if (prev) logBooking(id, prev); else logBooking(id, null);
    });
  };
  const cancelMeeting = (id: string) => {
    const prev = bookings[id];
    if (!prev) return;
    putBooking(id, undefined);
    setBook((x) => ({ ...x, open: false }));
    logBooking(id, null, prev);
    toast(bookCopy.cancelToast, () => { putBooking(id, prev); logBooking(id, prev); });
  };
  /** "Nudge Instead" from the booking drawer: nudge whoever the item waits on (its owner if that is you). */
  const nudgeInstead = (id: string) => {
    setBook((x) => ({ ...x, open: false }));
    const it = items.find((i) => i.id === id);
    const w = bookingData[id]?.waitingOn ?? blockedInfo[id]?.waitingOn ?? it?.owner ?? "AS";
    const who = people[w === "AS" ? it?.owner ?? w : w]?.name ?? "";
    if (nudged.has(id)) { toast(blockedPage.alreadyNudged); return; }
    setNudged(id, true);
    toast(bookCopy.nudgeToast(who), () => setNudged(id, false));
  };
  const bookItem = book.id ? items.find((i) => i.id === book.id) : undefined;

  const store: Store = {
    bookings, openBook,
    assignedRows: rowsWithAssigned, flash, teamRows, viewInAssigned, openCreate, openCreateTask, task: (id) => tasks.find((t) => t.id === id), ready: loaded, setRowDue, snoozeFollowUp, editRow, deleteRow,
    items, count, openCount, markDone, requestDone, subtasks, toggleSubtask, addSubtask, highlight, reopen, snooze, openAssign, unblock, nudged, setNudged, actionLog, settings, updateSettings, resetDemo, notifs, unreadCount, isUnread, notifDone, markRead, markAllRead, runNotif, undoNotif,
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
          ...rows.filter((r) => !isItem(r.id) && assign.ids.includes(r.id)).map((r) => ({ id: r.id, title: r.title, assignees: [r.owner] }) as unknown as FeedItem),
        ]}
        openCount={openCount}
        onClose={() => setAssign((a) => ({ ...a, open: false }))}
        onConfirm={confirmAssign}
      />
      {bookItem && (
        <Suspense fallback={null}>
          <BookSlotDrawer
            key={book.seq}
            open={book.open}
            item={bookItem}
            booking={bookings[bookItem.id]}
            onClose={() => setBook((x) => ({ ...x, open: false }))}
            onSend={(b) => sendBooking(bookItem.id, b)}
            onCancelMeeting={() => cancelMeeting(bookItem.id)}
            onNudge={() => nudgeInstead(bookItem.id)}
          />
        </Suspense>
      )}
      <CreateTaskDrawer
        key={`create-task-${createTask.seq}`}
        open={createTask.open}
        openCount={openCount}
        onClose={() => setCreateTask((c) => ({ ...c, open: false }))}
        onCreate={createTaskNow}
      />
    </Ctx.Provider>
  );
}

// Outside the provider (the /dev test page) the store is empty and actions do nothing.
const EMPTY: Store = {
  bookings: {}, openBook: () => {},
  assignedRows: [], flash: [], teamRows: teamProgress.rows, viewInAssigned: () => {}, openCreate: () => {}, openCreateTask: () => {}, task: () => undefined, ready: true, setRowDue: () => {}, snoozeFollowUp: () => {}, editRow: () => {}, deleteRow: () => {},
  items: baseItems, item: (id) => baseItems.find((i) => i.id === id), count: (_k, n) => n,
  openCount: (id) => people[id]?.openCount ?? 0, markDone: () => {}, requestDone: () => {}, subtasks: () => [], toggleSubtask: () => {}, addSubtask: () => {}, highlight: null, reopen: () => {}, snooze: () => {}, openAssign: () => {}, unblock: () => {}, nudged: new Set(), setNudged: () => {}, actionLog: [], logReport: () => {}, settings: defaultSettings, updateSettings: () => {}, resetDemo: () => {}, notifs: [], unreadCount: 0, isUnread: () => false, notifDone: {}, markRead: () => {}, markAllRead: () => {}, runNotif: () => {}, undoNotif: () => {},
};
export const useWork = () => useContext(Ctx) ?? EMPTY;

/** The item actions every card and page uses, so the three places behave the same. */
export function useItemActions() {
  const work = useWork();
  const router = useRouter();
  const toast = useToast();
  const from = fromSection(usePathname());
  return {
    onOpen: (i: FeedItem) => router.push(itemHref(i.id, from)),
    onAssign: (i: FeedItem) => work.openAssign([i.id]),
    onMarkDone: (i: FeedItem) => work.requestDone([i.id]),
    onSnooze: (i: FeedItem, option: string) => work.snooze([i.id], option),
    onBookSlot: (i: FeedItem) => work.openBook(i.id),
    onOpenSource: (i: FeedItem) => toast(feedPage.itemToast.openIn(i.src, i.ref)),
  };
}
