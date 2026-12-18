// WorkRadar mock data. All copy and data for the MVP live here.
// "Now" is Tuesday, 15 Dec 2026, 10:12 (IST).

export const NOW_DATE = "15 Dec 2026";
export const NOW_TIME = "10:12";
export const NOW_ISO = "2026-12-15"; // same day, for date pickers
export const NOW = { date: `Tuesday, ${NOW_DATE}`, time: NOW_TIME };

export type Source = "GitHub" | "Jira" | "Slack" | "Email";
export type Person = { id: string; name: string; role: string; bg: string; fg: string; openCount?: number };

export const people: Record<string, Person> = {
  AS: { id: "AS", name: "Ananya Shah", role: "Engineering Manager", bg: "#FFC93C", fg: "#1C1612" },
  KM: { id: "KM", name: "Kavya Menon", role: "Product Manager", bg: "#E4DBFF", fg: "#3D2A85", openCount: 3 },
  VN: { id: "VN", name: "Vikram Nair", role: "Backend Engineer", bg: "#DCEEFF", fg: "#0E3A66", openCount: 5 },
  IR: { id: "IR", name: "Ishita Roy", role: "Frontend Engineer", bg: "#E3F7EA", fg: "#17663A", openCount: 4 },
  AM: { id: "AM", name: "Arjun Mehta", role: "Backend Engineer", bg: "#E4DBFF", fg: "#3D2A85", openCount: 5 },
  NR: { id: "NR", name: "Nandini Rao", role: "Mobile Engineer", bg: "#FFD9D5", fg: "#8A1A12", openCount: 3 },
  RV: { id: "RV", name: "Rahul Verma", role: "QA Engineer", bg: "#CFF1DC", fg: "#17663A", openCount: 2 },
  TS: { id: "TS", name: "Tanvi Sharma", role: "DevOps Engineer", bg: "#FFF0C2", fg: "#6B4E00", openCount: 3 },
  RJ: { id: "RJ", name: "Rohan Joshi", role: "Mobile Engineer", bg: "#CFF1DC", fg: "#17663A", openCount: 2 },
  MB: { id: "MB", name: "Meghna Bose", role: "Product Designer", bg: "#FFF3CC", fg: "#6B4E00", openCount: 2 },
  PI: { id: "PI", name: "Priya Iyer", role: "Sales", bg: "#FFE3D6", fg: "#8A2A00" },
};

export const me = people.AS;
// Shown under the top bar on any page when the URL has ?demo=error.
export const errorBanner = {
  text: "Jira didn’t sync. Showing data from 10:06.",
  retry: "Retry",
  retryToast: "Jira synced again",
};
export const syncedLabel = "4 tools synced 6 min ago";

// ---------- Priority Feed (already ranked by the AI; index 0 = top) ----------
export type FeedItem = {
  id: string;
  src: Source | "WorkRadar";
  ref: string;            // e.g. "PR #482"
  title: string;
  chip: string;           // sentence case. "P1 · …" = priority, "Blocked …" = blocked
  meta: { icon: "stage" | "wait" | "due" | "user"; label: string; value: string }[];
  owner: string;          // person id
  assignees: string[];    // person ids, first one is the Owner
  progress: [number, number];
  comments: number;
  why: { reason: string; rule: string; source: string; stuck?: string };
};

export const feed: FeedItem[] = [
  {
    id: "pr-482", src: "GitHub", ref: "PR #482", title: "API rate-limit fix", chip: "Blocked 2 days",
    meta: [{ icon: "stage", label: "Stage", value: "In review" }, { icon: "wait", label: "Waiting On", value: "Kavya Menon · spec sign-off" }],
    owner: "VN", assignees: ["VN", "MB"], progress: [1, 4], comments: 7,
    why: { reason: "Waiting 2 days on Kavya Menon’s spec sign-off. Blocks 3 tasks.", rule: "Sign-off waiting more than 24 working hours", source: "GitHub PR #482",
            stuck: "Kavya Menon asked for load-test numbers before signing (Slack #api-team). The load-test task hasn’t started." },
  },
  {
    id: "mob-214", src: "Jira", ref: "MOB-214", title: "App crash on Android 14", chip: "P1 · Due today",
    meta: [{ icon: "due", label: "Due", value: "Today, 15 Dec 2026" }, { icon: "stage", label: "Stage", value: "In progress" }],
    owner: "NR", assignees: ["NR", "RV"], progress: [3, 5], comments: 4,
    why: { reason: "Due today and marked urgent by Ananya Shah.", rule: "Manager set Urgent", source: "Jira MOB-214" },
  },
  {
    id: "ops-88", src: "Jira", ref: "OPS-88", title: "Staging release pipeline failing", chip: "Blocked 1 day",
    meta: [{ icon: "wait", label: "Waiting On", value: "Infra access request" }, { icon: "due", label: "Due", value: "16 Dec 2026" }],
    owner: "TS", assignees: ["TS", "AM"], progress: [0, 3], comments: 2,
    why: { reason: "Waiting 1 day on an infra access request. Release is due 16 Dec.", rule: "Owner wrote “need access”", source: "Jira OPS-88",
            stuck: "The infra access request OPS-91 has no approver yet (Jira)." },
  },
  {
    id: "des-41", src: "Jira", ref: "DES-41", title: "Sign off: onboarding flow v2 designs", chip: "In review",
    meta: [{ icon: "user", label: "Requested By", value: "Meghna Bose" }, { icon: "due", label: "Due", value: "16 Dec 2026" }],
    owner: "MB", assignees: ["MB", "IR"], progress: [4, 5], comments: 3,
    why: { reason: "Meghna Bose asked for your sign-off. 2 tasks wait on it.", rule: "Sign-off waiting on you", source: "Jira DES-41" },
  },
  {
    id: "slack-sales", src: "Slack", ref: "#sales-team", title: "Reply to Sales on enterprise demo date", chip: "P1 · Customer waiting",
    meta: [{ icon: "user", label: "Asked By", value: "Priya Iyer · #sales-team" }, { icon: "due", label: "Due", value: "Today, 15 Dec 2026" }],
    owner: "AS", assignees: ["AS", "RJ"], progress: [0, 1], comments: 5,
    why: { reason: "Priya Iyer asked in #sales-team. Due today.", rule: "Due today", source: "Slack #sales-team" },
  },
  {
    id: "qa-19", src: "Jira", ref: "QA-19", title: "Load-test before release", chip: "Stale",
    meta: [{ icon: "wait", label: "Last Update", value: "3 days ago" }, { icon: "stage", label: "Stage", value: "Not started" }],
    owner: "TS", assignees: ["TS", "RV"], progress: [0, 2], comments: 0,
    why: { reason: "No update for 3 working days. The release depends on it.", rule: "Stale after 3 working days", source: "Jira QA-19" },
  },
  {
    id: "pr-488", src: "GitHub", ref: "PR #488", title: "Review: Webhook retry backoff", chip: "In review",
    meta: [{ icon: "user", label: "Requested By", value: "Arjun Mehta" }, { icon: "due", label: "Due", value: "Today, 15 Dec 2026" }],
    owner: "AM", assignees: ["AM"], progress: [2, 3], comments: 2,
    why: { reason: "Arjun Mehta asked for your review. Due today.", rule: "Review waiting on you", source: "GitHub PR #488" },
  },
  {
    id: "pr-491", src: "GitHub", ref: "PR #491", title: "Review: Mobile login A/B flag", chip: "In review",
    meta: [{ icon: "user", label: "Requested By", value: "Rohan Joshi" }, { icon: "due", label: "Due", value: "Today, 15 Dec 2026" }],
    owner: "RJ", assignees: ["RJ"], progress: [1, 2], comments: 1,
    why: { reason: "Rohan Joshi asked for your review. Due today.", rule: "Review waiting on you", source: "GitHub PR #491" },
  },
  {
    id: "pr-493", src: "GitHub", ref: "PR #493", title: "Review: Admin dashboard empty states", chip: "In review",
    meta: [{ icon: "user", label: "Requested By", value: "Ishita Roy" }, { icon: "due", label: "Due", value: "Today, 15 Dec 2026" }],
    owner: "IR", assignees: ["IR"], progress: [3, 4], comments: 3,
    why: { reason: "Ishita Roy asked for your review. Due today.", rule: "Review waiting on you", source: "GitHub PR #493" },
  },
  {
    id: "mob-login-v2", src: "Jira", ref: "MOB-231", title: "Mobile login v2", chip: "Blocked 1 day",
    meta: [{ icon: "wait", label: "Waiting On", value: "Meghna Bose · final designs" }, { icon: "stage", label: "Stage", value: "In progress" }],
    owner: "NR", assignees: ["NR"], progress: [1, 4], comments: 1,
    why: { reason: "Waiting 1 day on Meghna Bose’s final designs. Blocks 1 task.", rule: "Handoff waiting more than 1 working day", source: "Jira MOB-231",
            stuck: "Meghna Bose said the handoff is planned for 16 Dec (Slack #design)." },
  },
  {
    id: "mail-vendor", src: "Email", ref: "Email", title: "Approve vendor contract renewal", chip: "Waiting",
    meta: [{ icon: "user", label: "Requested By", value: "Priya Iyer · Email" }, { icon: "due", label: "Due", value: "18 Dec 2026" }],
    owner: "AS", assignees: ["AS"], progress: [0, 1], comments: 1,
    why: { reason: "Priya Iyer emailed for your approval. Due 18 Dec.", rule: "Approval waiting on you", source: "Email from Priya Iyer" },
  },
];

// ---------- Dashboard ----------
export const greeting = "Good morning, Ananya";
/** Greeting with the first name from onboarding (falls back to Ananya). */
export const greetingFor = (first: string) => `Good morning, ${first}`;
export const nextMeeting = "Next: Product Sync at 11:00 · in 48 min";

// Shown when the live AI call is off or fails. Same shape as the AI route's answer.
export const fallbackSummary = {
  headline: "3 blocked · 2 due today · 1 review waiting on you",
  topBlocker: "Vikram Nair is waiting 2 days on Kavya Menon’s sign-off. Clearing it frees 3 tasks.",
  sources: ["GitHub PR #482", "Jira MOB-214", "Jira DES-41"],
  isFallback: true,
};

export const meetings = [
  { time: "11:00", title: "Product Sync", with: "Kavya Menon, you", raise: { title: "API rate-limit fix", chip: "Blocked 2 days" } },
  { time: "14:00", title: "Release Readiness", with: "Tanvi Sharma, Rahul Verma, you", raise: { title: "Staging release pipeline", chip: "Blocked 1 day" } },
  { time: "16:30", title: "1:1 · Meghna Bose", with: "Meghna Bose, you", raise: null },
];
export const meetingSuggestion = "Kavya Menon is in your 11:00. Raise the PR #482 sign-off there instead of a nudge.";

export const teamSuggestion = "Tanvi Sharma has 2 not started and 1 blocked. Move “Load-test before release” to Rahul Verma, who has capacity.";

export const activity = [
  { time: "10:06", who: "VN", text: "pushed 2 commits to PR #482", src: "GitHub" as Source },
  { time: "09:52", who: "NR", text: "moved MOB-214 to In progress", src: "Jira" as Source },
  { time: "09:40", who: "PI", text: "asked for the enterprise demo date in #sales-team", src: "Slack" as Source },
  { time: "09:31", who: "TS", text: "wrote “need access” on OPS-88", src: "Jira" as Source },
  { time: "09:15", who: "MB", text: "requested your sign-off on DES-41", src: "Jira" as Source },
  { time: "08:58", who: "AM", text: "merged PR #479 · Webhook retries", src: "GitHub" as Source },
];

export const yesterdayAssignments = [
  { task: "Webhook retries", who: "AM", progress: "2/3", pct: 67 },
  { task: "Mobile login A/B test", who: "RJ", progress: "1/4", pct: 25 },
  { task: "Load-test before release", who: "TS", progress: "Not started", pct: 0 },
  { task: "Release notes 4.2", who: "RV", progress: "Done", pct: 100 },
];

// ---------- Item Details ----------
// Full detail exists for pr-482. Other ids use the same page with their feed data;
// sections without data here are hidden.
export type ItemDetailData = {
  id: string;
  aiSummary: string;
  freeSlot: string;
  opened: string;
  chips: string[];
  progress: { label: string; date?: string; state: "done" | "current" | "todo" }[];
  blocker: { headline: string; short: string; rows: { label: string; value: string }[] };
  pinnedNote: { text: string; by: string; when: string };
  details: {
    owner: { id: string; role: string; star: boolean };
    collaborators: string[];
    waitingOn: { id: string };
    due: string;
    priorityChip: string;
    source: string;
  };
  subtasks: { title: string; done: boolean }[];
  blocks: { title: string; href: string }[];
  timeline: { when: string; who: string; what: string }[];
};

export const itemDetail: ItemDetailData = {
  id: "pr-482",
  aiSummary: "Rate-limit fix for the public API. Code review is done; it waits on Kavya Menon’s spec sign-off for 2 days and blocks 3 tasks.",
  freeSlot: "Kavya Menon and Vikram Nair are both free at 11:45 today.",
  opened: "Opened 10 Dec 2026 by Vikram Nair",
  chips: ["Blocked 2 days", "P1 · Blocks 3 tasks"],
  progress: [
    { label: "Assigned", date: "11 Dec", state: "done" },
    { label: "Picked Up", date: "11 Dec", state: "done" },
    { label: "In Progress", date: "12 Dec", state: "done" },
    { label: "In Review", date: "13 Dec · 2d", state: "current" },
    { label: "Done", state: "todo" },
  ],
  blocker: {
    headline: "Blocked on Kavya Menon’s sign-off · 2 days",
    short: "she’s waiting on load-test numbers, and that task hasn’t started.",
    rows: [
      { label: "Blocked On", value: "Spec sign-off from Kavya Menon (Product Manager)" },
      { label: "Since", value: "13 Dec 2026, 16:20 · 2 days · rule: sign-off waiting over 24 working hours" },
      { label: "Why Stuck", value: "Kavya Menon asked for load-test numbers before signing (Slack #api-team, 14 Dec). The load-test subtask has not started." },
      { label: "Impact", value: "Blocks 3 tasks: Webhook retries, Login v2 API, Admin dashboard" },
      { label: "Sources", value: "GitHub PR #482 · Slack #api-team · Jira MOB-219" },
    ],
  },
  pinnedNote: { text: "Ship behind the feature flag. Rahul Verma runs regression before merge.", by: "AS", when: "12 Dec 2026, 10:05" },
  details: {
    owner: { id: "VN", role: "Senior Backend Engineer", star: true },
    collaborators: ["MB"],
    waitingOn: { id: "KM" },
    due: "17 Dec 2026",
    priorityChip: "P1 · Blocks 3 tasks",
    source: "GitHub PR #482",
  },
  subtasks: [
    { title: "Add token-bucket limiter", done: true },
    { title: "Spec sign-off from Kavya Menon", done: false },
    { title: "Load-test at 2× traffic", done: false },
    { title: "Update API docs", done: false },
  ],
  blocks: ["Webhook retries", "Login v2 API", "Admin dashboard"].map((title) => ({ title, href: `/search?q=${encodeURIComponent(title)}` })),
  timeline: [
    { when: "Today, 10:06", who: "VN", what: "pushed 2 commits" },
    { when: "13 Dec 2026, 16:20", who: "VN", what: "requested sign-off from Kavya Menon" },
    { when: "11 Dec 2026, 10:05", who: "AS", what: "assigned Vikram Nair (Owner) and Meghna Bose · marked Urgent" },
    { when: "10 Dec 2026, 09:12", who: "VN", what: "opened PR #482" },
  ],
};
export const itemDetails: Record<string, ItemDetailData> = { [itemDetail.id]: itemDetail };

export const itemPage = {
  openIn: (src: string) => `Open in ${src}`,
  assign: "Assign",
  snooze: "Snooze",
  detailsTitle: "Details",
  editDetails: "Edit Details",
  editToast: "Editing is designed, not in this MVP",
  progressTitle: "Progress",
  noteTitle: "Pinned Note",
  editNote: "Edit Pinned Note",
  noteBy: (name: string, when: string) => `${name} · ${when}`,
  subtasksTitle: "Subtasks",
  subtaskLabel: (t: string) => `Mark “${t}” done`,
  blocksTitle: "Blocks",
  blocksCount: (n: number) => `${n} ${n === 1 ? "task" : "tasks"}`,
  timelineTitle: "Activity",
  todo: "To do",
  assignedLine: (names: string[]) => `assigned ${names[0]} (Owner)${names.length > 1 ? ` and ${names.slice(1).join(", ")}` : ""}`,
  blockerLabel: "BLOCKER",
  showBreakdown: "Show breakdown",
  hideBreakdown: "Hide breakdown",
  bookSlot: "Book 15-Min Slot",
  nudge: "Nudge Kavya Menon",
  nudged: "Nudge Sent",
  nudgeTitle: "Nudge Kavya Menon",
  nudgeHint: "Edit the message before sending. Nothing is sent until you press Send.",
  nudgeVia: "Sends in Slack",
  nudgeDraft: "Hi Kavya Menon, PR #482 (API rate-limit fix) has waited 2 days on your spec sign-off and blocks 3 tasks. Could you look at it today? Vikram Nair can share the load-test status. Thank you, Ananya",
  nudgeDraftLabel: "Message",
  send: "Send",
  cancel: "Cancel",
  nudgeToast: "Nudge sent to Kavya Menon in Slack",
  fields: {
    owner: "Owner",
    collaborators: "Collaborators",
    waitingOn: "Waiting On",
    due: "Due",
    priority: "Priority",
    source: "Source",
  },
  ownerTip: "Owner",
};

// ---------- Search ----------
export const searchDemo = {
  query: "what is vikram stuck on",
  understoodAs: [{ key: "person", label: "Person: Vikram Nair" }, { key: "status", label: "Status: Blocked" }],
  answer: "1 item: API rate-limit fix, waiting on Kavya Menon’s sign-off for 2 days. It blocks 3 tasks.",
  answerSources: ["GitHub PR #482", "Slack #api-team"],
  logs: [
    "13 Dec · Vikram Nair requested sign-off on PR #482",
    "11 Dec · Ananya Shah assigned PR #482 to Vikram Nair",
    "10 Dec · Vikram Nair opened PR #482",
  ],
};

export type SearchStatus = "Blocked" | "In Review" | "Due Today" | "Stale";
export type SearchTask = {
  id: string; src: Source | "WorkRadar"; ref: string; title: string; chip: string;
  waiting?: string; people: string[]; statuses: SearchStatus[]; href?: string;
};
// Extra tasks (not in the Priority Feed). Vikram Nair owns or works on these.
export const searchExtraTasks: SearchTask[] = [
  { id: "mob-221", src: "Jira", ref: "MOB-221", title: "Login v2 API", chip: "In review", people: ["VN", "NR"], statuses: ["In Review"] },
  { id: "mob-224", src: "Jira", ref: "MOB-224", title: "Admin dashboard endpoints", chip: "P1 · Due today", people: ["VN", "IR"], statuses: ["Due Today"] },
  { id: "mob-226", src: "Jira", ref: "MOB-226", title: "Update API docs", chip: "Stale", people: ["VN"], statuses: ["Stale"] },
];
export const searchPage = {
  understood: "Understood as:",
  removeChip: (l: string) => `Remove filter ${l}`,
  filterRemoved: "Filter removed",
  aiLabel: "AI ANSWER",
  sourcesLabel: "Sources:",
  nudge: "Nudge Kavya Menon",
  nudgeToast: "Nudge sent to Kavya Menon in Slack",
  openItem: "Open Item",
  openItemHref: "/item/pr-482",
  tabs: { all: "All", tasks: "Tasks", people: "People", logs: "Logs" },
  tabsLabel: "Search results",
  panel: { status: "Status", source: "Source", person: "Person", label: "Filters" },
  statuses: ["Blocked", "In Review", "Due Today", "Stale"] as SearchStatus[],
  sources: ["Jira", "GitHub", "Slack", "Email"] as Source[],
  personName: "Vikram Nair",
  groups: { blocked: "Blocked Tasks", tasks: "Tasks", people: "People", logs: "Logs" },
  waitingOn: (n: string) => `Waiting on ${n}`,
  person: { role: "Senior Backend Engineer", stats: "4 open · 1 blocked" },
  empty: (q: string) => `No matches for “${q}”. Try removing a filter.`,
  clear: "Clear Filters",
  openPerson: "Open Profile",
  designedToast: "Profiles are designed, not in this MVP",
};

// ---------- Snooze options ----------
export const snoozeOptions = ["Later today · 16:00", "Tomorrow · 09:00", "Next week · Mon 09:00"];
/** "Later today · 16:00" → "16:00 today", "Tomorrow · 09:00" → "09:00 tomorrow", "Next week · Mon 09:00" → "Mon 09:00". */
export const snoozeWhen = (option: string) => {
  const time = option.split(" · ")[1] ?? option;
  if (option.startsWith("Later today")) return `${time} today`;
  if (option.startsWith("Tomorrow")) return `${time} tomorrow`;
  return time; // "Mon 09:00"
};

// ---------- Manager actions (Assign, Mark Done, Snooze) ----------
/** AI-suggested person per item, with a one-line reason and its source. The manager still picks. */
export const assignSuggestions: Record<string, { who: string; reason: string; source: string }> = {
  "pr-482": { who: "KM", reason: "Kavya Menon owns the spec sign-off that blocks this PR and has capacity.", source: "GitHub PR #482 · team workload" },
  "mob-214": { who: "RJ", reason: "Rohan Joshi is a Mobile Engineer with capacity.", source: "Jira MOB-214 · team workload" },
  "ops-88": { who: "TS", reason: "Tanvi Sharma is the DevOps owner and can chase the access request directly.", source: "Jira OPS-88 · team workload" },
  "des-41": { who: "MB", reason: "Meghna Bose designed the onboarding flow and has capacity.", source: "Jira DES-41 · team workload" },
  "slack-sales": { who: "KM", reason: "Kavya Menon, Product Manager, knows the demo timeline and has capacity.", source: "Slack #sales-team · team workload" },
  "qa-19": { who: "RV", reason: "Rahul Verma has capacity and the testing skill.", source: "Jira QA-19 · team workload" },
  "mail-vendor": { who: "KM", reason: "Kavya Menon has capacity. Contract approval still needs your decision.", source: "Email from Priya Iyer · team workload" },
};
export const assignCopy = {
  title: "Assign Task",
  titleMany: (n: number) => `Assign ${n} Tasks`,
  searchLabel: "Search people",
  searchPlaceholder: "Search people",
  titleLabel: "Task title",
  titlePlaceholder: "What needs doing?",
  hint: "First pick is the Owner ★",
  owner: "Owner",
  ownerTip: "Owner",
  aiPick: "AI Pick",
  aiLabel: "AI SUGGESTION",
  sourceLabel: (s: string) => `Source: ${s}`,
  none: "No one matches your search.",
  cancel: "Cancel",
  assign: "Assign",
  save: "Save",
  unchangedTip: "Nothing has changed yet",
  pickTip: "Pick at least one person",
  viewInAssigned: "View in Assigned",
  summary: {
    owner: (name: string) => `Owner: ${name}`,
    ownerStays: (name: string) => `Owner: ${name} stays`,
    ownerChanged: (from: string, to: string) => `Owner: ${from} → ${to}`,
    stays: (names: string[]) => `${names.join(", ")} ${names.length > 1 ? "stay" : "stays"}`,
    added: (names: string[]) => `${names.join(", ")} added`,
    removed: (names: string[]) => `Removed: ${names.join(", ")}`,
    freesUp: (n: number) => `${n} open → ${n - 1} · frees up`,
    plain: (n: number) => `${n} open`,
  },
  pickLabel: (name: string) => `Pick ${name}`,
  workload: {
    free: (n: number, after: number) => `${n} open → ${after} · stays free`,
    busy: (n: number, after: number) => `${n} open → ${after} · gets busy`,
    over: (n: number, after: number) => `${n} open → ${after} · overloaded`,
    busyFrom: 4,
    overFrom: 6,
    colors: { free: "#17663A", busy: "#6B4E00", over: "#A1170F" },
  },
  toast: (names: string[]) => `Assigned to ${names[0]} (Owner)${names.length > 1 ? ` + ${names.length - 1}` : ""}`,
  toastMany: (n: number, names: string[]) => `${n} ${n === 1 ? "task" : "tasks"} assigned to ${names[0]} (Owner)${names.length > 1 ? ` + ${names.length - 1}` : ""}`,
};
export const doneBanner = {
  text: (stamp: string) => `Marked done · ${stamp}`,
  caughtUp: "You’re all caught up",
  undo: "Undo",
  backToTodo: "Back to To Do",
  backToDashboard: "Back to Dashboard",
  next: "Next priority item →",
  reopen: "Reopen",
  reopenToast: "Item reopened",
};
export const subtaskCopy = {
  add: "+ Add subtask",
  inputLabel: "New subtask",
  inputPlaceholder: "Describe the subtask, then press Enter",
  addedNote: "Added in WorkRadar",
  confirmTitle: (open: number, total: number) => `${open} of ${total} subtasks are still open`,
  confirmTitleMany: (n: number) => `${n} items still have open subtasks`,
  confirmOpenLine: (title: string, open: number, total: number) => `${title}: ${open} of ${total} open`,
  review: "Review Subtasks",
  doneAnyway: "Mark Done Anyway",
  allDone: "All subtasks are done. Mark this as done?",
  markDone: "Mark Done",
};
export const actionCopy = {
  doneChip: "Done",
  unblockedChip: "Unblocked",
  snoozedChip: (when: string) => `Snoozed · ${when}`,
  doneToast: (n: number) => (n === 1 ? "Marked done" : `${n} items marked done`),
  snoozeToast: (when: string, n: number) => (n === 1 ? `Snoozed until ${when}` : `${n} items snoozed until ${when}`),
  snoozeMenuLabel: "Snooze until",
  snoozeBack: "Back",
};

// ---------- Shared UI copy (components + /dev/components test page) ----------
export const ui = {
  menu: {
    assign: "Assign",
    markDone: "Mark Done",
    snooze: "Snooze",
    bookSlot: "Book 15-Min Slot",
    openIn: (src: string) => `Open in ${src}`,
    label: "More actions",
    infoLabel: "Why it’s flagged",
  },
  why: {
    title: "WHY IT’S FLAGGED",
    rule: "Rule",
    synced: (src: string) => `${src} · synced 6 min ago`,
    note: "AI suggestion · you decide",
    open: "Open Details",
  },
  ai: { label: "AI SUMMARY", note: "AI suggestion · you decide" },
  toast: { undo: "Undo" },
  drawer: { close: "Close" },
};

export const devPage = {
  title: "Components",
  intro: "Every reusable component, in every state. Dev only.",
  sections: {
    buttons: "Buttons",
    chips: "Chips",
    ai: "AI Box",
    avatars: "Avatars",
    card: "Card",
    overlays: "Drawer and Toast",
    feed: "Feed Cards",
  },
  buttons: { primary: "Create Task", secondary: "Mark Done", disabled: "Disabled", icon: "Notifications" },
  chips: [
    { group: "Priority", items: ["P1 · Due today", "P1 · Customer waiting"] },
    { group: "Blocked", items: ["Blocked 2 days", "Blocked 1 day"] },
    { group: "Status", items: ["In review", "Done", "Waiting", "Stale", "Snoozed", "Free 11:45", "AI Pick"] },
  ],
  cardText: "A plain card: white, 1px line border, 12px radius.",
  openDrawer: "Open Drawer",
  drawerTitle: "Drawer",
  drawerBody: "Slides in from the right. Press Esc or click the backdrop to close.",
  showToast: "Show Toast",
  toastMessage: "Marked PR #482 done",
  actionLog: (a: string, t: string) => `${a}: ${t}`,
};

// ---------- App shell ----------
export type NavItem = { href: string; label: string; icon: string; count?: number; badge?: { bg: string; fg: string } };
export const brand = "WorkRadar";
export const nav: { group: string; items: NavItem[] }[] = [
  {
    group: "Work",
    items: [
      { href: "/", label: "Dashboard", icon: "dashboard" },
      { href: "/feed", label: "To Do", icon: "todo" },
      { href: "/feed?tab=Reviews", label: "Reviews", icon: "reviews", count: 4, badge: { bg: "#FFE3D6", fg: "#8A2A00" } },
      { href: "/assigned", label: "Assigned", icon: "assigned" },
      { href: "/blocked", label: "Blocked", icon: "blocked", count: 3, badge: { bg: "#FFE5E3", fg: "#A1170F" } },
    ],
  },
  {
    group: "Records",
    items: [
      { href: "/logs", label: "Logs", icon: "logs" },
      { href: "/reports", label: "Reports", icon: "reports" },
    ],
  },
];
export const settingsNav: NavItem = { href: "/settings", label: "Settings", icon: "settings" };

// Page title and the one contextual primary button, per route.
export const pageMeta: Record<string, { title: string; action?: string; plus?: boolean; toast?: string; create?: boolean }> = {
  "/": { title: "Dashboard", action: "Create Task", plus: true, create: true },
  "/feed": { title: "To Do", action: "Create Task", plus: true, create: true },
  "/item": { title: "Item Details", action: "Mark Done" },
  "/search": { title: "Search", action: "Create Task", plus: true, create: true },
  "/blocked": { title: "Blocked", action: "Create Task", plus: true, create: true },
  "/assigned": { title: "Assigned", action: "Assign Task", plus: true },
  "/reports": { title: "Reports" },
  "/logs": { title: "Logs" },
};
export const topBar = {
  searchPlaceholder: "Search tasks, reviews, people, logs",
  searchLabel: "Search",
  shortcut: "⌘K",
  bell: "Notifications",
  unread: true,
};
// ---------- Book Unblock Slot (calendar booking) ----------
export type SlotDay = "today" | "tomorrow" | "thu";
export type BookSlot = { id: string; day: SlotDay; time: string; pick?: boolean };
/** Mock free/busy for each blocked item. `people` are the two people involved (the manager is always the organiser).
 *  Only free/busy is used: no meeting titles for other people. */
export const bookingData: Record<string, { waitingOn: string; owner: string; people: string[]; slots: BookSlot[]; note: string; agenda: string }> = {
  "pr-482": {
    waitingOn: "KM", owner: "VN", people: ["KM", "VN"],
    slots: [{ id: "s1", day: "today", time: "11:45", pick: true }, { id: "s2", day: "today", time: "15:30" }, { id: "s3", day: "tomorrow", time: "09:30" }],
    note: "You’re both free at 11:45 today. That’s the earliest shared slot.",
    agenda: "Sign off the rate-limit spec for PR #482. Kavya Menon wanted load-test numbers first; Vikram Nair will bring them. 3 tasks wait on it.",
  },
  "mob-login-v2": {
    waitingOn: "MB", owner: "NR", people: ["MB", "NR"],
    slots: [{ id: "s1", day: "tomorrow", time: "10:00", pick: true }, { id: "s2", day: "tomorrow", time: "14:30" }, { id: "s3", day: "thu", time: "09:30" }],
    note: "Meghna Bose and Nandini Rao are both free at 10:00 tomorrow. That’s the earliest shared slot.",
    agenda: "Hand off the final mobile login designs (MOB-231). Meghna Bose shares the files; Nandini Rao confirms what she needs. 1 task waits on it.",
  },
  "ops-88": {
    waitingOn: "AS", owner: "TS", people: ["TS"],
    slots: [{ id: "s1", day: "today", time: "12:15", pick: true }, { id: "s2", day: "today", time: "16:45" }, { id: "s3", day: "tomorrow", time: "09:00" }],
    note: "You and Tanvi Sharma are both free at 12:15 today. That’s the earliest shared slot.",
    agenda: "Approve the infra access request OPS-91 so the staging pipeline (OPS-88) can be fixed. Tanvi Sharma confirms exactly which access she needs. The release is due 16 Dec.",
  },
};
export type Booking = { slotId: string; day: SlotDay; time: string; attendees: string[]; agenda: string; meet: boolean; bookedAt: number };
export const BOOKING_UNDO_MS = 10 * 60 * 1000; // Undo stays valid for 10 minutes in the demo
export const bookCopy = {
  title: "Book Unblock Slot",
  waitingLine: (waiting: string, owner: string) => `Waiting on ${waiting} · ${owner} owns it`,
  slotsTitle: "Suggested Slots",
  slotsLabel: "Suggested 15-minute slots",
  minutes: "15 min",
  aiPick: "AI Pick",
  current: "Current",
  days: { today: "Today", tomorrow: "Tomorrow", thu: "Thu" } as Record<SlotDay, string>,
  dayLower: { today: "today", tomorrow: "tomorrow", thu: "Thursday" } as Record<SlotDay, string>,
  source: "Source · Google Calendar free/busy",
  loading: "Loading free slots",
  attendeesTitle: "Attendees",
  organiser: "Organiser",
  you: "You (Ananya Shah)",
  remove: (name: string) => `Remove ${name}`,
  agendaTitle: "Agenda",
  agendaLabel: "Meeting agenda",
  meet: "Add Google Meet link",
  privacy: "WorkRadar only sees free/busy for other people. It never shows what their meetings are.",
  cancel: "Cancel",
  close: "Close",
  send: "Send Invite",
  pickSlot: "Pick a slot",
  needAttendee: "Keep at least one other attendee",
  failed: "Couldn’t send the invite. Try again.",
  retry: "Retry",
  noSlots: "No shared free time in the next 2 working days.",
  noSlotsHint: "Nothing is booked. A nudge is the quicker way to unblock this.",
  nudgeInstead: "Nudge Instead",
  nudgeToast: (name: string) => `Nudge sent to ${name} in Slack`,
  alreadyTitle: (when: string) => `Already booked for ${when}`,
  alreadyHint: "The invite is in Google Calendar. Reschedule picks a new time and replaces it.",
  reschedule: "Reschedule",
  cancelMeeting: "Cancel Meeting",
  when: (b: { day: SlotDay; time: string }) => `${b.time} ${bookCopy.dayLower[b.day]}`,
  chip: (b: { day: SlotDay; time: string }) => `Slot booked · ${b.day === "today" ? b.time : `${bookCopy.days[b.day]} ${b.time}`}`,
  chipShort: "Slot booked",
  viewBooking: "View Booking",
  toast: (b: { day: SlotDay; time: string }) => `Invite sent for ${bookCopy.when(b)} · Google Calendar`,
  rescheduleToast: (b: { day: SlotDay; time: string }) => `Meeting moved to ${bookCopy.when(b)} · Google Calendar`,
  cancelToast: "Meeting cancelled · invite withdrawn",
  meetingTitle: (title: string) => `Unblock: ${title}`,
  logText: (b: { day: SlotDay; time: string }, names: string[]) => `You booked ${b.time}${b.day === "today" ? "" : ` ${bookCopy.dayLower[b.day]}`} with ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]} for `,
  cancelLogText: (b: { day: SlotDay; time: string }) => `You cancelled the ${bookCopy.when(b)} meeting for `,
  whatLine: (b: { day: SlotDay; time: string }) => `booked a 15-min slot at ${bookCopy.when(b)}`,
};

// ---------- Notifications (bell in the top bar) ----------
export type NotifKind = "open" | "approve-access" | "sign-off" | "approve-pr" | "nudge" | "reply";
export type NotifAction = { key: string; label: string; kind: NotifKind; primary?: boolean; done?: string; failVerb?: string };
export type Notif = {
  id: string; day: "today" | "yesterday";
  who: string;                 // person id, or "WR" for WorkRadar itself
  src: Source | "WorkRadar";
  text: string;                // the sentence after the name
  object: string;              // linked to the item when `item` is set
  item?: string;               // feed item id
  quote?: string;
  date: string; time: string;
  unread: boolean; needsAction: boolean; mention: boolean;
  actions: NotifAction[];
};
export const notifications: Notif[] = [
  { id: "n-kavya", day: "today", who: "KM", src: "Slack", text: "replied about", object: "API rate-limit fix", item: "pr-482",
    quote: "Happy to sign once I see the load-test numbers.", date: NOW_DATE, time: "10:11", unread: true, needsAction: false, mention: true,
    actions: [{ key: "open", label: "Open", kind: "open" }] },
  { id: "n-tanvi", day: "today", who: "TS", src: "Jira", text: "flagged as blocked:", object: "Staging release pipeline failing", item: "ops-88",
    date: NOW_DATE, time: "10:10", unread: true, needsAction: true, mention: false,
    actions: [{ key: "approve", label: "Approve Access", kind: "approve-access", primary: true, done: "Access approved", failVerb: "approve access" }, { key: "open", label: "Open", kind: "open" }] },
  { id: "n-meghna-signoff", day: "today", who: "MB", src: "Jira", text: "sent for your sign-off:", object: "Sign off: onboarding flow v2 designs", item: "des-41",
    date: NOW_DATE, time: "10:05", unread: true, needsAction: true, mention: false,
    actions: [{ key: "signoff", label: "Sign Off", kind: "sign-off", primary: true, done: "Signed off", failVerb: "sign off" }, { key: "view", label: "View", kind: "open" }] },
  { id: "n-arjun", day: "today", who: "AM", src: "GitHub", text: "requested your review on:", object: "PR #488 Webhook retry backoff", item: "pr-488",
    date: NOW_DATE, time: "09:48", unread: true, needsAction: true, mention: false,
    actions: [{ key: "approve", label: "Approve", kind: "approve-pr", primary: true, done: "Approved in GitHub", failVerb: "approve" }, { key: "review", label: "Review", kind: "open" }] },
  { id: "n-radar", day: "today", who: "WR", src: "WorkRadar", text: "Not started after 3 days:", object: "Load-test before release", item: "qa-19",
    date: NOW_DATE, time: "09:00", unread: true, needsAction: true, mention: false,
    actions: [{ key: "nudge", label: "Nudge Tanvi Sharma", kind: "nudge", done: "Nudge sent to Tanvi Sharma", failVerb: "nudge" }] },
  { id: "n-meghna-mention", day: "yesterday", who: "MB", src: "Slack", text: "mentioned you in #design about", object: "Mobile login v2", item: "mob-login-v2",
    quote: "@Ananya final designs land tomorrow morning.", date: "14 Dec 2026", time: "18:42", unread: true, needsAction: true, mention: true,
    actions: [{ key: "reply", label: "Reply", kind: "reply", done: "Reply sent in Slack", failVerb: "send" }] },
  { id: "n-rahul", day: "yesterday", who: "RV", src: "Jira", text: "marked done:", object: "Release notes 4.2",
    date: "14 Dec 2026", time: "18:20", unread: false, needsAction: false, mention: false, actions: [] },
];
/** The one notification that arrives 20 seconds after page load (once per session). */
export const arrivingNotif: Notif = {
  id: "n-nandini", day: "today", who: "NR", src: "Jira", text: "moved", object: "MOB-214 to In review",
  date: NOW_DATE, time: "10:12", unread: true, needsAction: false, mention: false, actions: [],
};
export const ARRIVE_AFTER_MS = 20000;
export const notificationsCopy = {
  title: "Notifications",
  markAll: "Mark All as Read",
  tabs: [{ key: "all", label: "All" }, { key: "action", label: "Needs Action" }, { key: "mentions", label: "Mentions" }],
  tabsLabel: "Notification filters",
  groups: { today: "Today", yesterday: "Yesterday" },
  bellLabel: (n: number) => (n > 0 ? `Notifications, ${n} unread` : "Notifications"),
  undo: "Undo",
  unreadLabel: "Unread",
  you: "WorkRadar",
  replyLabel: "Your reply",
  replyPlaceholder: "Write a reply",
  send: "Send",
  cancel: "Cancel",
  replyToast: "Reply sent in Slack",
  nudgeToast: "Nudge sent to Tanvi Sharma in Slack",
  footer: "View All Activity in Logs",
  empty: {
    all: { title: "No notifications yet", body: "New activity from your tools shows up here." },
    action: { title: "You’re all caught up", body: "Nothing needs your action right now." },
    mentions: { title: "No mentions yet", body: "When someone mentions you, it shows up here." },
  },
  loading: "Loading notifications",
  error: "Couldn’t load notifications. Check your connection.",
  retry: "Retry",
  updatedToast: "Notifications updated",
  failed: (verb: string) => `Couldn’t ${verb}. Try again.`,
  newPill: "1 new",
  showOlder: "Show Older",
  olderToast: "Older notifications are designed, not in this MVP",
  markAllToast: "All notifications marked as read",
  markAllDisabled: "Everything is read",
  sendDisabled: "Write a reply first",
};
export const notFoundPage = {
  title: "This page does not exist.",
  body: "The link may be old, or the address may have a typo.",
  back: "Back to Dashboard",
};

// ---------- Dashboard ----------
export type Kpi = {
  id: string; label: string; value: number; sub: string;
  trend: "up" | "down" | "flat"; tone: "good" | "bad" | "flat";
  dot: string; spark: number[]; href: string;
};
export const kpis: Kpi[] = [
  { id: "needs-action", label: "Needs Action", value: 7, sub: "−2 vs yesterday", trend: "down", tone: "good", dot: "#FFB894", spark: [3, 4, 4, 5, 4, 5, 4, 3, 3, 2], href: "/feed" },
  { id: "reviews", label: "Reviews", value: 4, sub: "", trend: "up", tone: "bad", dot: "#B9A3FF", spark: [2, 1, 2, 3, 2, 2, 3, 2, 3, 4], href: "/feed?tab=Reviews" },
  { id: "blocked", label: "Blocked", value: 3, sub: "", trend: "down", tone: "good", dot: "#FF9E97", spark: [5, 5, 4, 4, 5, 3, 4, 3, 4, 3], href: "/blocked" },
  { id: "due-today", label: "Due Today", value: 5, sub: "1 at risk", trend: "flat", tone: "flat", dot: "#FFD66B", spark: [2, 3, 2, 4, 3, 3, 2, 4, 3, 4], href: "/feed?tab=Due%20Today" },
  { id: "assigned", label: "Assigned", value: 28, sub: "3 not started", trend: "up", tone: "good", dot: "#8EDDB0", spark: [3, 3, 4, 4, 4, 5, 4, 5, 5, 5], href: "/assigned" },
];
/** Sub-lines the Dashboard works out from the shared store. */
export const kpiSub = {
  reviews: (dueToday: number) => `${dueToday} due today`,
  blocked: (days: number) => (days > 0 ? `Longest ${days}d` : "Nothing blocked"),
};
export const trendColors = { good: "#2E9E5B", bad: "#D9362B", flat: "#8A7F73" };

export const stages = [
  { key: "done", label: "Done", color: "#2E9E5B" },
  { key: "review", label: "In Review", color: "#0E3A66" },
  { key: "progress", label: "In Progress", color: "#3B9EFF" },
  { key: "notStarted", label: "Not Started", color: "#C9BDAE" },
  { key: "blocked", label: "Blocked", color: "#D9362B" },
] as const;
export type StageKey = (typeof stages)[number]["key"];
export type StageCounts = Partial<Record<StageKey, number>>;
export const teamProgress: { sprint: string; tasks: number; rows: { id: string; role: string; counts: StageCounts }[] } = {
  sprint: "Sprint 24",
  tasks: 28,
  rows: [
    { id: "VN", role: "Backend", counts: { done: 2, review: 1, progress: 1, blocked: 1 } },
    { id: "IR", role: "Frontend", counts: { done: 1, review: 1, progress: 2 } },
    { id: "AM", role: "Backend", counts: { done: 3, progress: 1, notStarted: 1 } },
    { id: "NR", role: "Mobile", counts: { progress: 2, blocked: 1 } },
    { id: "RV", role: "QA", counts: { done: 2, review: 2 } },
    { id: "TS", role: "DevOps", counts: { notStarted: 2, blocked: 1 } },
    { id: "RJ", role: "Data", counts: { done: 1, progress: 1 } },
    { id: "MB", role: "Design", counts: { done: 1, review: 1 } },
  ],
};

export const timeToValue = {
  bars: [
    { label: "Tue 1", hours: 9.5 }, { label: "Wed 2", hours: 8.0 }, { label: "Thu 3", hours: 7.2 },
    { label: "Fri 4", hours: 6.8 }, { label: "Mon 7", hours: 5.5 }, { label: "Tue 8", hours: 4.1 },
    { label: "Wed 9", hours: 3.6 }, { label: "Thu 10", hours: 2.8 }, { label: "Fri 11", hours: 2.2 },
    { label: "Today", hours: 1.6 },
  ],
  color: "#FFC4A8",
  todayColor: "#FF8A5C",
};

export const dashboardCopy = {
  summaryAction: "View Blockers",
  summarySources: "Sources",
  feedTitle: "Priority Feed",
  seeAll: "See All",
  tabs: [
    { key: "priority", label: "Priority", count: 7 },
    { key: "blocked", label: "Blocked", count: 3 },
    { key: "assigned", label: "Assigned", count: 28 },
    { key: "reviews", label: "Reviews", count: 4 },
  ],
  emptyTab: "Nothing here right now.",
  teamTitle: "Team Progress",
  teamSub: (sprint: string, tasks: number) => `${sprint} · ${tasks} assigned tasks by stage, per person`,
  byPerson: "By Person",
  byRole: "By Role",
  tasksLabel: (n: number) => `${n} ${n === 1 ? "task" : "tasks"}`,
  reassign: "Reassign",
  reassignToast: "Reassign is a suggestion only. Nothing was moved.",
  ttvTitle: "Time to Value",
  ttvCaption: "Median time from item arriving to your action · down from 9.5 h to 1.6 h",
  hours: (h: number) => `${h} h`,
  meetingsTitle: "Today’s Meetings",
  meetingsSource: "Google Calendar",
  raise: "Raise:",
  meetingAiLabel: "AI SUGGESTION",
  activityTitle: "Today’s Activity",
  activityNow: `Now ${NOW.time}`,
  activityAll: "View All in Logs",
  yesterdayTitle: "Yesterday’s Assignments",
  nudge: "Nudge 2 Not Started",
  nudgeToast: "Nudge queued for 2 not-started tasks",
  createTaskToast: "Create Task is designed, not in this MVP",
};

/** A date from the picker ("2026-12-17") as the app writes it: card/details "17 Dec 2026" ("Today, 15 Dec 2026"), table "17 Dec" ("Today"). */
export function dueLabels(iso: string): { full: string; short: string; today: boolean } {
  const [y, m, d] = iso.split("-").map(Number);
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  const today = iso === NOW_ISO;
  return { full: today ? `Today, ${d} ${mon} ${y}` : `${d} ${mon} ${y}`, short: today ? "Today" : `${d} ${mon}`, today };
}

// Item Details links carry ?from=<section> so the sidebar can highlight where the user came from.
const fromByPath: Record<string, string> = { "/": "dashboard", "/feed": "todo", "/blocked": "blocked", "/assigned": "assigned", "/search": "search", "/logs": "logs" };
export const fromSection = (path: string) => fromByPath[path];
export const sidebarHrefFor: Record<string, string> = { dashboard: "/", todo: "/feed", blocked: "/blocked", assigned: "/assigned", logs: "/logs" }; // search: nothing
export const itemHref = (id: string, from?: string) => (from ? `/item/${id}?from=${from}` : `/item/${id}`);

// Breadcrumb on Item Details (the page the user came from › this item).
export const breadcrumbCopy = {
  label: "Breadcrumb",
  todo: "To Do",
  todoTab: (tab: string) => `To Do · ${tab}`,
  search: (q: string) => `Search: “${q}”`,
  searchPlain: "Search",
  fallback: "Item Details",
};

// ---------- Create Task drawer ----------
export const createTaskCopy = {
  title: "Create Task",
  titleLabel: "Title",
  titlePlaceholder: "What needs doing?",
  titleError: "Add a title to create the task.",
  descLabel: "Description",
  descOptional: "Optional",
  descPlaceholder: "Add context, links or what “done” looks like",
  createInLabel: "Create In",
  createIn: ["WorkRadar", "Jira", "GitHub"] as const,
  createInNote: "Creates a draft in WorkRadar now; syncing to the tool is designed, not in this MVP",
  assignLabel: "Assign To",
  assignHint: "First pick is the Owner ★. If nobody is picked, you are the Owner.",
  dueLabel: "Due Date",
  noDue: "No due date",
  clearDue: "Clear",
  priorityLabel: "Priority",
  priorities: ["Normal", "Urgent"] as const,
  chipNormal: "Not started",
  chipUrgentToday: "P1 · Due today",
  chipUrgent: "P1 · Urgent",
  attach: "Attach File or Proof",
  attachToast: "Attachments are designed, not in this MVP",
  cancel: "Cancel",
  create: "Create Task",
  created: "Task created",
  open: "Open",
  stage: "Not started",
  reason: "You created this task today.",
  rule: "Created in WorkRadar",
  opened: (name: string) => `Created ${NOW_DATE} by ${name}`,
  draftFor: (tool: string) => `WorkRadar · draft for ${tool}`,
  discardTitle: "Discard this task?",
  discardBody: "What you typed will be lost.",
  keepEditing: "Keep Editing",
  discard: "Discard",
  noInsights: "AI insights appear once there’s activity on this task",
  descriptionTitle: "Description",
  progress: [
    { label: "Created", state: "done" },
    { label: "Picked Up", state: "todo" },
    { label: "In Progress", state: "todo" },
    { label: "In Review", state: "todo" },
    { label: "Done", state: "todo" },
  ] as { label: string; state: "done" | "current" | "todo" }[],
  activity: "created this task",
  notFoundTitle: "Task not found",
  notFoundBody: "This task may have been removed or undone.",
  backToTodo: "Back to To Do",
};

export const feedPage = {
  title: "To Do",
  subtitle: "Everything that needs you, ranked by urgency · from Jira, GitHub, Slack and Email · synced 6 min ago",
  tabsLabel: "To Do",
  tabs: [
    { key: "priority", label: "Priority", count: 7 },
    { key: "blocked", label: "Blocked", count: 3 },
    { key: "reviews", label: "Reviews", count: 4 },
    { key: "due", label: "Due Today", count: 5 },
    { key: "snoozed", label: "Snoozed", count: 2 },
    { key: "done", label: "Done", count: 12 },
  ],
  selectAll: "Select All",
  selectItem: (title: string) => `Select ${title}`,
  filters: [
    { key: "source", label: "Source", value: "All", icon: "source", options: ["All", "Jira", "GitHub", "Slack", "Email"] },
    { key: "status", label: "Status", value: "Open", icon: "status", options: ["Open", "Blocked", "In Review", "Done"] },
    { key: "owner", label: "Owner", value: "Anyone", icon: "owner", options: ["Anyone", "Me", "My Team"] },
    { key: "sort", label: "Sort", value: "Urgency", icon: "sort", options: ["Urgency", "Due Date", "Newest"] },
  ],
  filterToast: "Filters are designed, not in this MVP",
  empty: {
    default: "Nothing here right now.",
    snoozed: "Nothing snoozed. Items you snooze will wait here until they are due again.",
    done: "Nothing marked done yet. Items you finish will show here.",
  },
  emptyTitle: "Nothing here",
  backToPriority: "Back to Priority",
  whyStuck: "Why stuck:",
  bulk: {
    hint: "Select cards to act on them",
    disabledTip: "Select cards first",
    selected: (n: number) => `${n} selected`,
    clear: "Clear",
    snooze: "Snooze",
    assign: "Assign",
    markDone: "Mark Done",
    toast: (action: string, n: number) => `${action}: ${n} ${n === 1 ? "item" : "items"}`,
  },
  itemToast: {
    assign: (t: string) => `Assign: ${t}`,
    markDone: (t: string) => `Marked done: ${t}`,
    snooze: (t: string) => `Snoozed: ${t}`,
    openIn: (src: string, ref: string) => `Open in ${src} (${ref}) is designed, not in this MVP`,
  },
};

/** Team blocker and notification rules sent to the AI with every summary call. */
export const teamRules = [
  "Sign-off waiting more than 24 working hours is a blocker",
  "Owner writing “need access” is a blocker",
  "Handoff waiting more than 1 working day is a blocker",
  "Manager set Urgent always ranks first",
  "At most one nudge per person per item per day",
];

export const summaryStrip = {
  label: "SUMMARY",
  loading: "Reading 4 tools…",
  aiNote: "AI suggestion · you decide",
  sourcesLabel: "Sources",
  fallbackNote: "AI unavailable · showing counts",
  retryLabel: "Retry AI summary",
  regenerateLabel: "Regenerate",
  checkThis: "Check this",
  digestLabel: "AI DIGEST",
  cachedNote: "cached",
  checkThisTitle: (titles: string) => `The AI is not sure about: ${titles}. Open it to check.`,
  count: (n: number) => `${n} blocked`,
  none: "Nothing is blocked right now",
  action: "View Blockers",
  href: "/blocked",
};

/** Where a Dashboard or sidebar tab opens. Priority is /feed; Assigned has its own page. */
export const feedTabHref = (key: string) => {
  if (key === "priority") return "/feed";
  if (key === "assigned") return "/assigned";
  const label = feedPage.tabs.find((t) => t.key === key)?.label ?? key;
  return `/feed?tab=${encodeURIComponent(label)}`;
};
/** Read a ?tab= value (a label such as "Due Today", or a key) as a To Do tab key. */
export const feedTabFromParam = (param: string | null) => {
  const p = (param ?? "").toLowerCase();
  return feedPage.tabs.find((t) => t.key === p || t.label.toLowerCase() === p)?.key ?? "priority";
};


// ---------- Blocked page ----------
/** Extra facts for each blocked feed item. `waitingOn` is a person id; "AS" means the item waits on you. */
export const blockedInfo: Record<string, { blocking: number; reason: string; waitingOn: string; summary: string; nudgeDraft?: string }> = {
  "pr-482": {
    blocking: 3, reason: "Spec sign-off pending", waitingOn: "KM",
    summary: "waiting 2d on Kavya Menon’s sign-off · clears 3 tasks",
    nudgeDraft: "Hi Kavya, the API rate-limit fix is waiting on your spec sign-off for 2 days. It blocks 3 tasks. Can you sign off today?",
  },
  "ops-88": { blocking: 1, reason: "Infra access request", waitingOn: "AS", summary: "waiting 1d on your access approval · clears 1 task" },
  "mob-login-v2": {
    blocking: 1, reason: "Final designs not handed off", waitingOn: "MB",
    summary: "waiting 1d on Meghna Bose’s final designs · clears 1 task",
    nudgeDraft: "Hi Meghna, Nandini is waiting on the final mobile login designs. When can you hand them off?",
  },
};
export const blockedPage = {
  title: "Blocked",
  subtitle: "Who is stuck, on whom, and why · synced 6 min ago",
  tabsLabel: "Blocked",
  tabs: [
    { key: "all", label: "All" },
    { key: "people", label: "Waiting on People" },
    { key: "you", label: "Waiting on You" },
  ],
  ownerLine: (owner: string, blocking: number, reason: string) =>
    `Owner ${owner} · Blocking ${blocking} ${blocking === 1 ? "task" : "tasks"} · ${reason}`,
  whyStuck: "Why stuck:",
  waitingOn: "Waiting on",
  you: "(you)",
  nudge: "Nudge",
  nudgedChip: "Nudged",
  openItem: "Open Item",
  approve: "Approve Access",
  approveToast: (name: string) => `Access approved. ${name} was notified.`,
  bookSlot: "Book 15-Min Slot",
  modalTitle: (name: string) => `Nudge ${name}`,
  modalHint: "Edit the message before sending. Nothing is sent until you press Send in Slack.",
  draftLabel: "Message",
  via: "Sends in Slack",
  send: "Send in Slack",
  cancel: "Cancel",
  nudgeToast: (name: string) => `Nudge sent to ${name} in Slack`,
  alreadyNudged: "Already nudged today. Next nudge allowed tomorrow.",
  aiNote: "AI suggestion · you decide",
  emptyTitle: "No blocked items",
  empty: {
    all: "Nothing is blocked right now. Nice work.",
    people: "No one is waiting on a teammate right now.",
    you: "Nothing is waiting on you right now.",
  },
  backToAll: "Back to All",
};


// ---------- Assigned page ----------
export type AssignedStage = "not-started" | "in-progress" | "in-review" | "blocked" | "done";
export type AssignedRow = {
  id: string;
  feedId?: string;        // set when the row is the same work as a feed item (shared store)
  src: Source | "WorkRadar";
  title: string;
  owner: string;          // person id
  assigned: string;       // "11 Dec"
  due: string;            // "17 Dec" or "Today"
  stage: AssignedStage;
  chip: string;           // sentence case
  progress: [number, number];
  update: string;
  mine?: boolean;         // created in WorkRadar: can be edited and deleted
};
export const assignedRows: AssignedRow[] = [
  { id: "pr-482", feedId: "pr-482", src: "GitHub", title: "API rate-limit fix", owner: "VN", assigned: "11 Dec", due: "17 Dec", stage: "blocked", chip: "Blocked 2 days", progress: [1, 4], update: "Commit 2h ago" },
  { id: "mob-214", feedId: "mob-214", src: "Jira", title: "App crash on Android 14", owner: "NR", assigned: "12 Dec", due: "Today", stage: "in-progress", chip: "In progress", progress: [3, 5], update: "Started 09:15" },
  { id: "as-webhook", src: "Jira", title: "Webhook retries", owner: "AM", assigned: "14 Dec", due: "16 Dec", stage: "in-progress", chip: "In progress", progress: [2, 3], update: "Comment 1h ago" },
  { id: "qa-19", feedId: "qa-19", src: "Jira", title: "Load-test before release", owner: "TS", assigned: "14 Dec", due: "16 Dec", stage: "not-started", chip: "Not started", progress: [0, 2], update: "No update in 1d" },
  { id: "as-ab-test", src: "Jira", title: "Mobile login A/B test", owner: "RJ", assigned: "14 Dec", due: "18 Dec", stage: "in-progress", chip: "In progress", progress: [1, 4], update: "Updated 3h ago" },
  { id: "as-retry-after", src: "GitHub", title: "Retry-After headers for API errors", owner: "VN", assigned: "13 Dec", due: "16 Dec", stage: "in-review", chip: "In review", progress: [3, 3], update: "PR opened 09:48" },
  { id: "as-release-notes", src: "Jira", title: "Release notes 4.2", owner: "RV", assigned: "14 Dec", due: "15 Dec", stage: "done", chip: "Done", progress: [2, 2], update: "Done 08:40" },
  { id: "as-illustrations", src: "Jira", title: "Error-state illustrations", owner: "MB", assigned: "12 Dec", due: "17 Dec", stage: "not-started", chip: "Not started", progress: [0, 3], update: "No update in 3d" },
  { id: "as-interview-loop", src: "WorkRadar", title: "Prepare Q1 interview loop", owner: "RV", assigned: "15 Dec", due: "19 Dec", stage: "not-started", chip: "Not started", progress: [0, 2], update: "Created today", mine: true },
];

export const assignedPage = {
  title: "Assigned",
  subtitle: "Work you handed out · track progress, nudge when it goes quiet",
  tabsLabel: "Assigned",
  tabs: [
    { key: "all", label: "All" },
    { key: "not-started", label: "Not Started" },
    { key: "in-progress", label: "In Progress" },
    { key: "in-review", label: "In Review" },
    { key: "blocked", label: "Blocked" },
    { key: "done", label: "Done" },
  ] as { key: "all" | AssignedStage; label: string }[],
  columns: ["Task", "Owner", "Assigned", "Due", "Stage", "Progress", "Last Update", "Actions"],
  tableLabel: "Assigned tasks",
  today: "Today",
  noDue: "Not set",
  // Copy for rows that finish or snooze elsewhere (feed, Item Details).
  doneUpdate: "Done just now",
  assignedUpdate: "Assigned just now",
  newRow: { assigned: "15 Dec", update: "Created today" },
  nudge: "Nudge",
  nudgeDone: "Nothing to nudge. This task is done.",
  nudgedChip: "Nudged",
  nudgeToast: (name: string) => `Nudge sent to ${name} in Slack`,
  alreadyNudged: "Already nudged today",
  more: "More actions",
  menu: {
    reassign: "Reassign",
    changeDue: "Change Due Date",
    snoozeFollowUp: "Snooze Follow-up",
    comment: "Comment",
    edit: "Edit Task",
    delete: "Delete Task",
  },
  followUpSnoozed: (when: string) => `Follow-up snoozed · ${when}`,
  followUpToast: (when: string) => `Follow-up snoozed until ${when}`,
  followUpLabel: "Snooze follow-up until",
  dueLabel: "New due date",
  dueSave: "Save",
  dueCancel: "Cancel",
  dueToast: (title: string, due: string) => `Due date for “${title}” is now ${due}`,
  commentToast: (title: string) => `Comments are designed, not in this MVP (${title})`,
  editTitle: "Edit Task",
  editLabel: "Task title",
  editSave: "Save",
  editToast: "Task updated",
  deleteTitle: "Delete this task?",
  deleteBody: (title: string) => `“${title}” will be removed from Assigned. You can undo right after.`,
  deleteCancel: "Cancel",
  deleteConfirm: "Delete Task",
  deleteToast: "Task deleted",
  createToast: (title: string, name: string) => `“${title}” assigned to ${name}`,
  emptyTitle: "No tasks here",
  empty: {
    all: "You have not handed out any work yet. Use Assign Task to start.",
    "not-started": "Everything you assigned has started.",
    "in-progress": "Nothing is in progress right now.",
    "in-review": "Nothing is waiting for review right now.",
    blocked: "Nothing you assigned is blocked.",
    done: "Nothing is done yet.",
  } as Record<string, string>,
  backToAll: "Back to All",
};

export const reportsPage = {
  title: "Reports",
  subtitle: "Weekly team report and an AI-drafted update for leadership · week of 8–15 Dec 2026",
  weekTitle: "This Week",
  kpis: [
    { id: "shipped", label: "Shipped", value: "10", sub: "+3 vs last week", tone: "good" as const },
    { id: "blocked", label: "Blocked Now", value: "", sub: "−2 vs last week", tone: "good" as const },
    { id: "ttv", label: "Time to Value", value: "1.6 h", sub: "Target ≤ 1 h", tone: "flat" as const },
    { id: "same-day", label: "Same-day Resolution", value: "64%", sub: "Target ≥ 70%", tone: "flat" as const },
  ],
  blockedFallback: 3,
  /** The two radial gauges. fill = value / max (or 1 − value / max when lower is better); the target tick sits at the same scale. */
  gauges: [
    {
      id: "same-day", label: "Same-day Resolution", sub: "Target ≥ 70%", caption: "today’s rate",
      value: 64, target: 70, max: 100, lowerIsBetter: false, display: "64%", scaleStart: "0%", scaleEnd: "100%", targetLabel: "70%",
      note: (blocked: number) => `6 pts below target · driven by ${blocked} blocked items that wait more than a day (Jira OPS-88, GitHub PR #482).`,
    },
    {
      id: "ttv", label: "Time to Value", sub: "Target ≤ 1 h", caption: "today’s median",
      value: 1.6, target: 1, max: 10, lowerIsBetter: true, display: "1.6 h", scaleStart: "10 h", scaleEnd: "0 h", targetLabel: "1 h",
      note: (blocked: number) => `0.6 h above target · ${blocked} blocked items wait longest for a first action (Jira OPS-88, GitHub PR #482).`,
    },
  ],
  ttvTitle: "Time to Value",
  ttvSub: "Median hours to first action on urgent items and blockers · last 10 working days",
  ranges: ["7D", "10D", "30D"],
  rangesLabel: "Date range",
  rangeToast: "More history is designed, not in this MVP",
  targetLabel: "Target: 1 h",
  targetHours: 1,
  axis: [10, 5, 0],
  bigValue: "1.6 h",
  bigLabel: "Today's median",
  delta: "−83% vs 1 Dec",
  deltaColor: "#17663A",
  draftTitle: "Draft Update for Leadership",
  draftSub: "AI draft from this week's activity · edit before sending",
  draftLabel: "Update draft",
  edited: "Edited",
  regenerate: "Regenerate",
  regenerateToast: "Draft restored to the AI version",
  send: "Send to #leadership",
  confirmTitle: "Send Update to #leadership?",
  confirmBody: "The draft posts to #leadership in Slack as Ananya Shah. 12 people see it. Messages can be edited in Slack after posting.",
  cancel: "Cancel",
  confirm: "Send Update",
  sentToast: "Update sent to #leadership",
  sourcesTitle: "Sources Used",
  sourcesBody: "Built from 42 events: 18 Jira, 14 GitHub, 7 Slack, 3 Email. Team-level only, no individual scores.",
  sourcesLink: "View Events in Logs",
  pastTitle: "Past Reports",
  pastToast: "Past reports are designed, not in this MVP",
  currentWeek: "Week of 8–15 Dec",
  past: ["Week of 1–8 Dec", "Week of 24 Nov–1 Dec", "Week of 17–24 Nov"],
  sent: "Sent",
  sentBanner: (stamp: string) => `Sent to #leadership · ${stamp} · 12 people`,
  sentNote: "Sent. To change it, edit the message in Slack.",
  undo: "Undo",
  sentButton: "Sent",
  newDraft: "Start New Draft",
  newDraftToast: "New draft started from the AI version",
};

// ---------- Logs ----------
/** A log sentence is plain text and item links. A link is { id, label } and opens /item/<id>. */
export type LogSeg = string | { id: string; label: string };
export type LogDay = "today" | "yesterday" | "dec13";
export type LogSource = Source | "WorkRadar";
export type LogEvent = { id: string; day: LogDay; time: string; who: string; src: LogSource; segs: LogSeg[]; ref: string; note?: string; item?: string; what?: string };

const REF_RE = /(PR #\d+|[A-Z]{2,4}-\d+|#[a-z-]+)/g;
/** Turn a sentence into segments. Refs that match a feed item become links; the first ref found is returned for the right-hand column. */
export function linkRefs(text: string): { segs: LogSeg[]; ref: string } {
  const byRef = new Map(feed.filter((f) => f.ref !== "Email").map((f) => [f.ref, f]));
  let ref = "";
  const segs: LogSeg[] = [];
  text.split(REF_RE).forEach((part, i) => {
    if (i % 2 === 0) { if (part) segs.push(part); return; }
    ref ||= part;
    const hit = byRef.get(part);
    segs.push(hit ? { id: hit.id, label: part } : part);
  });
  return { segs, ref: ref || "Email" };
}

const mk = (id: string, day: LogDay, time: string, who: string, src: Source, text: string): LogEvent => ({ id, day, time, who, src, ...linkRefs(text) });

export const logEvents: LogEvent[] = [
  ...activity.map((a, i) => mk(`t${i}`, "today", a.time, a.who, a.src, a.text)),
  mk("y1", "yesterday", "17:40", "KM", "Slack", "asked for load-test numbers before signing off on PR #482 in #api-team"),
  mk("y2", "yesterday", "15:05", "TS", "Jira", "opened infra access request OPS-91 for OPS-88"),
  mk("y3", "yesterday", "14:20", "MB", "Jira", "linked MOB-231 to the design handoff"),
  mk("y4", "yesterday", "11:48", "RV", "Jira", "marked Release notes 4.2 as Done"),
  mk("y5", "yesterday", "11:30", "VN", "GitHub", "requested sign-off from Kavya Menon on PR #482"),
  mk("d1", "dec13", "16:30", "AM", "GitHub", "opened PR #479 · Webhook retries"),
  mk("d2", "dec13", "11:10", "NR", "Jira", "created MOB-214 · App crash on Android 14"),
  mk("d3", "dec13", "10:05", "VN", "GitHub", "opened PR #482 · API rate-limit fix"),
];

export const logPage = {
  title: "Logs",
  subtitle: "Everything that happened across your tools and in WorkRadar · newest first",
  filterLabel: "Filter logs",
  filterPlaceholder: "Filter logs",
  sourcesLabel: "Source",
  sources: ["All", "Jira", "GitHub", "Slack", "Email", "WorkRadar"],
  dateLabel: "Date",
  dates: ["Today", "Yesterday", "This week"],
  groupLabel: { today: "Today · 15 Dec 2026", yesterday: "Yesterday · 14 Dec 2026", dec13: "13 Dec 2026" } as Record<LogDay, string>,
  listLabel: "Log events",
  emptyTitle: "No events match these filters",
  emptyBody: "Try a different source or date, or clear the filters.",
  clear: "Clear Filters",
  me: "Ananya Shah",
  you: "You",
  // Sentences for actions taken in WorkRadar (the view adds the name in front). Item names become links.
  assigned: (to: string[]) => ["assigned ", ` to ${to.join(", ")}`] as const,
  doneText: "marked ",
  doneAfter: " as Done",
  snoozedText: "snoozed ",
  snoozedAfter: (when: string) => ` until ${when}`,
  followUpText: "snoozed the follow-up on ",
  nudgedText: (name: string) => `nudged ${name} on `,
  unblockedText: "unblocked ",
  accessText: "approved access for ",
  signedOffText: "signed off ",
  approvedText: "approved ",
  reportText: "sent the weekly update to #leadership",
  createdTask: "created ",
  createdText: (title: string, name: string) => `created “${title}” and assigned it to ${name}`,
};


// ---------- Settings ----------
export const STORAGE_KEY = "workradar-demo-v2";
export type AppSettings = {
  rules: { review: boolean; link: boolean; phrases: boolean; stale: boolean; staleDays: number };
  morningTime: string;
  digestTo: string;
  ai: boolean;
};
export const defaultSettings: AppSettings = {
  rules: { review: true, link: true, phrases: true, stale: true, staleDays: 3 },
  morningTime: "08:30",
  digestTo: "Slack DM",
  ai: true,
};
export const settingsPage = {
  title: "Settings",
  subtitle: "Choose what WorkRadar reads, what it flags and when it tells you.",
  navLabel: "Settings sections",
  sections: [
    { id: "tools", label: "Connected Tools" },
    { id: "rules", label: "Blocker Rules" },
    { id: "notifications", label: "Notifications" },
    { id: "ai", label: "AI" },
    { id: "demo", label: "Demo" },
  ],
  tools: {
    title: "Connected Tools",
    subtitle: "WorkRadar only reads. It never writes to these tools.",
    connected: "Connected",
    synced: "Synced 6 min ago",
    manage: "Manage",
    manageToast: "Managing connections is designed, not in this MVP",
    rows: [
      { id: "slack", name: "Slack", reads: "Channels you’re in · #api-team, #sales-team, #design" },
      { id: "jira", name: "Jira", reads: "Projects your team works in · tickets, status and blocked-by links" },
      { id: "github", name: "GitHub", reads: "Repos your team owns · pull requests, reviews and checks" },
      { id: "email", name: "Email (Gmail)", reads: "Threads you’re on · only mail that mentions a tracked item" },
      { id: "calendar", name: "Google Calendar", reads: "Free/busy for your team; titles only for your own meetings" },
    ],
  },
  rules: {
    title: "Blocker Rules",
    subtitle: "These rules decide what shows up as blocked or stale.",
    saved: "Rules saved",
    daysLabel: "Days",
    daysUnit: "working days",
    items: [
      { key: "review", title: "Review or sign-off waits", desc: "A review or sign-off waits more than 24 working hours" },
      { key: "link", title: "Blocked-by link", desc: "A blocked-by link points to an open item" },
      { key: "phrases", title: "Waiting phrases", desc: "Someone writes “waiting on”, “blocked by” or “need access”" },
      { key: "stale", title: "Stale items", desc: "Mark stale after 3 working days without updates" },
    ] as const,
    staleDesc: (n: number) => `Mark stale after ${n} working ${n === 1 ? "day" : "days"} without updates`,
  },
  notifications: {
    title: "Notifications",
    subtitle: "When and where WorkRadar reaches you.",
    saved: "Settings saved",
    morning: "Morning Summary",
    morningHint: "Sent every working day at this time",
    digestTo: "Send Digest To",
    digestOptions: ["Slack DM", "Email"],
    nudge: "Nudge Limit",
    nudgeNote: "One nudge per person per item per day",
    quiet: "Quiet Hours",
    quietValue: "19:00–09:30",
    quietHint: "Nothing is sent in this window",
  },
  ai: {
    title: "AI",
    subtitle: "How WorkRadar uses AI.",
    toggle: "AI suggestions are on",
    toggleOff: "AI suggestions are off",
    toggleHint: "Turn off to hide AI boxes and suggestions across the app",
    note: "WorkRadar suggests. You decide. Nothing is sent, assigned or closed without your click.",
    modelCached: "Model: cached answers (no API key)",
    modelLive: "Model: live",
    view: "View the AI system instruction",
    drawerTitle: "AI System Instruction",
    readOnly: "Read-only · from docs/system-instruction.md",
    missing: "The system instruction could not be loaded.",
  },
  demo: {
    title: "Demo",
    subtitle: "Actions in this demo are saved in your browser so they survive a refresh.",
    reset: "Reset Demo Data",
    confirmTitle: "Reset all actions?",
    confirmBody: "Assigned, done, snoozed and nudged items go back to the start.",
    cancel: "Cancel",
    confirm: "Reset",
    toast: "Demo reset",
  },
};

// ---------- Walkthrough page (/walkthrough) ----------
export const walkthroughPage = {
  metaTitle: "WorkRadar walkthrough",
  metaDescription: "A 3-minute video walkthrough of WorkRadar, the AI work radar for Engineering Managers.",
  title: "WorkRadar walkthrough",
  intro: "A 3-minute tour of the MVP: the Dashboard, Priority Feed, Item Details, Search, and Assign, Mark Done and Snooze with Undo.",
  credit: "Built by Pooja Anant Kulkarni, Senior Product Designer",
  videoSrc: "/video/workradar-walkthrough.mp4?v=5",
  posterSrc: "/video/workradar-walkthrough-poster.jpg",
  videoLabel: "WorkRadar walkthrough video",
  noVideo: "Your browser can't play this video.",
  download: "Download Video",
  downloadName: "WorkRadar-walkthrough.mp4",
  openApp: "Open the App",
  meta: "MP4 · 3:37 · 8 MB",
  scope: "Desktop-first MVP with mock data.",
  linksTitle: "Project Links",
  links: [
    { label: "Project Hub", note: "Overview, problem and decisions", href: "https://claude.ai/artifact/D1EvczGqxCRSBtoA3dyvPc" },
    { label: "PRD", note: "Product requirements in Notion", href: "https://app.notion.com/p/WorkRadar-PRD-43767f5d4170817eb600de0186f535dc" },
    { label: "AI System Instruction", note: "The deck behind the AI summary", href: "https://claude.ai/artifact/CDLUCHz2NKCX1AY9qtCZLN" },
    { label: "AI Workflow", note: "How WorkRadar was built with AI", href: "https://claude.ai/artifact/NNmhT9wfKANS5XgY1opeh8" },
    { label: "Figma File", note: "Dashboard, Reports and Blocked screens", href: "https://www.figma.com/design/vjD3DT4BMzwgBZSzA7FD0S/Work-Radar?node-id=80-5874" },
    { label: "Submission Hub", note: "One-page summary with the video and all links", href: "https://claude.ai/artifact/54R5Z3hR6u47XPcdLwh6Yf" },
  ],
  newTab: "(opens in a new tab)",
};

// ---------- Onboarding (/onboarding) ----------
// First-run setup before the Dashboard. Mock connections only; WorkRadar never writes to these tools.
export type OnboardingFlagKey = "blockers" | "missedReplies" | "overdue" | "reviews" | "stale";
export const onboardingPage = {
  metaTitle: "Set up WorkRadar",
  metaDescription: "Connect your tools, add your team and choose what WorkRadar flags.",
  stepLabel: (n: number, total: number) => `Step ${n} of ${total}`,
  progressLabel: "Setup progress",
  steps: ["Welcome", "Connect Tools", "Add Your Team", "What to Flag"],
  back: "Back",
  next: "Continue",
  finish: "Go to Dashboard",
  sideTitle: "Set up in about 2 minutes",
  sideNote: "You can change all of this later in Settings.",
  welcome: {
    eyebrow: "Welcome to WorkRadar",
    title: "Your team’s work from Slack, Jira, GitHub and Email, in one view.",
    body: "Each morning WorkRadar answers four questions for you:",
    questions: ["What is my top work today?", "What happened today?", "What needs my attention now?", "Who is blocked?"],
    trustLabel: "YOU STAY IN CONTROL",
    trust: "You decide. WorkRadar flags work, not people: nothing ranks your team. It never assigns, closes or messages anyone without your click.",
    start: "Get Started",
    nameLabel: "Your Name",
    namePlaceholder: "e.g. Ananya Shah",
    emailLabel: "Work Email",
    emailPlaceholder: "e.g. ananya@company.com",
    emailError: "Enter a valid email, like name@company.com",
    nameNote: "Shown on your profile, and saved so the WorkRadar team can see who tried this demo.",
    need: "Enter your name and a valid email to continue",
  },
  tools: {
    title: "Connect your tools",
    subtitle: "WorkRadar only reads. It never writes to these tools.",
    connect: "Connect",
    connecting: "Connecting",
    connected: "Connected",
    connectedToast: (name: string) => `${name} connected`,
    count: (n: number, total: number) => `${n} of ${total} connected`,
    demoNote: "Demo: no real sign-in happens here.",
    connectAll: "Connect All",
    need: "Connect at least one tool to continue",
  },
  team: {
    title: "Add your team",
    subtitle: "WorkRadar tracks work for the people you add. We’ve filled in your team from Jira.",
    roleLabel: (name: string) => `Role for ${name}`,
    nameLabel: "Name",
    namePlaceholder: "Full name",
    remove: (name: string) => `Remove ${name}`,
    add: "Add Person",
    count: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
    newPerson: "New person",
    privacy: "Only roles are saved for this demo, never names.",
    need: "Add at least one person, with a name, to continue",
  },
  flags: {
    title: "What should WorkRadar flag?",
    subtitle: "Pick what reaches your Priority Feed. Everything else stays quiet.",
    items: [
      { key: "blockers", title: "Blockers", desc: "A blocked-by link, or someone writes “waiting on”, “blocked by” or “need access”", on: false },
      { key: "missedReplies", title: "Missed replies", desc: "Someone asked you or your team a question and nobody replied in 4 working hours", on: false },
      { key: "overdue", title: "Overdue items", desc: "A task or ticket passed its due date and isn’t done", on: false },
      { key: "reviews", title: "Reviews waiting", desc: "A review or sign-off waits more than 24 working hours", on: false },
      { key: "stale", title: "Stale items", desc: "No updates for 3 working days", on: false },
    ] as { key: OnboardingFlagKey; title: string; desc: string; on: boolean }[],
    summaryLabel: "YOUR FEED WILL SHOW",
    summaryNone: "Nothing yet. Turn on at least one to see a Priority Feed.",
    summary: (titles: string[]) => titles.join(" · "),
    need: "Turn on at least one to continue",
  },
  doneToast: (first: string) => `You’re all set, ${first}. Change what WorkRadar flags anytime in Settings.`,
  replay: "Replay Onboarding",
  replayHint: "Walk through the first-run setup again",
  walkthroughLink: "Try the Onboarding",
};

/** Roles offered on the Add Your Team step. */
export const onboardingRoles = [
  "Engineering Manager", "Product Manager", "Backend Engineer", "Frontend Engineer", "Mobile Engineer",
  "QA Engineer", "DevOps Engineer", "Product Designer", "Other",
];
/** People prefilled on the Add Your Team step (everyone on the team except you and Sales). */
export const onboardingTeam = ["KM", "VN", "IR", "AM", "NR", "RV", "TS", "RJ", "MB"];
