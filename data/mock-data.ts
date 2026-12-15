// WorkRadar mock data. All copy and data for the MVP live here.
// "Now" is Tuesday, 15 Dec 2026, 10:12 (IST).

export const NOW = { date: "Tuesday, 15 Dec 2026", time: "10:12" };

export type Source = "GitHub" | "Jira" | "Slack" | "Email";
export type Person = { id: string; name: string; role: string; bg: string; fg: string };

export const people: Record<string, Person> = {
  AS: { id: "AS", name: "Ananya Shah", role: "Engineering Manager", bg: "#FFC93C", fg: "#1C1612" },
  KM: { id: "KM", name: "Kavya Menon", role: "Product Manager", bg: "#E4DBFF", fg: "#3D2A85" },
  VN: { id: "VN", name: "Vikram Nair", role: "Backend Engineer", bg: "#DCEEFF", fg: "#0E3A66" },
  IR: { id: "IR", name: "Ishita Roy", role: "Frontend Engineer", bg: "#E3F7EA", fg: "#17663A" },
  AM: { id: "AM", name: "Arjun Mehta", role: "Backend Engineer", bg: "#E4DBFF", fg: "#3D2A85" },
  NR: { id: "NR", name: "Nandini Rao", role: "Mobile Engineer", bg: "#FFD9D5", fg: "#8A1A12" },
  RV: { id: "RV", name: "Rahul Verma", role: "QA Engineer", bg: "#CFF1DC", fg: "#17663A" },
  ZS: { id: "ZS", name: "Zoya Sheikh", role: "DevOps Engineer", bg: "#FFF0C2", fg: "#6B4E00" },
  RJ: { id: "RJ", name: "Rohan Joshi", role: "Mobile Engineer", bg: "#CFF1DC", fg: "#17663A" },
  MB: { id: "MB", name: "Meghna Bose", role: "Product Designer", bg: "#FFF3CC", fg: "#6B4E00" },
  PI: { id: "PI", name: "Priya Iyer", role: "Sales", bg: "#FFE3D6", fg: "#8A2A00" },
};

export const me = people.AS;
export const syncedLabel = "4 tools synced 6 min ago";

// ---------- Priority Feed (already ranked by the AI; index 0 = top) ----------
export type FeedItem = {
  id: string;
  src: Source;
  ref: string;            // e.g. "PR #482"
  title: string;
  chip: string;           // sentence case. "P1 · …" = priority, "Blocked …" = blocked
  meta: { icon: "stage" | "wait" | "due" | "user"; label: string; value: string }[];
  owner: string;          // person id
  assignees: string[];    // person ids, first one is the Owner
  progress: [number, number];
  comments: number;
  why: { reason: string; rule: string; source: string };
};

export const feed: FeedItem[] = [
  {
    id: "pr-482", src: "GitHub", ref: "PR #482", title: "API rate-limit fix", chip: "Blocked 2 days",
    meta: [{ icon: "stage", label: "Stage", value: "In review" }, { icon: "wait", label: "Waiting On", value: "Kavya Menon · spec sign-off" }],
    owner: "VN", assignees: ["VN", "MB"], progress: [1, 4], comments: 7,
    why: { reason: "Waiting 2 days on Kavya Menon’s spec sign-off. Blocks 3 tasks.", rule: "Sign-off waiting more than 24 working hours", source: "GitHub PR #482" },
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
    owner: "ZS", assignees: ["ZS", "AM"], progress: [0, 3], comments: 2,
    why: { reason: "Waiting 1 day on an infra access request. Release is due 16 Dec.", rule: "Owner wrote “need access”", source: "Jira OPS-88" },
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
    owner: "ZS", assignees: ["ZS", "RV"], progress: [0, 2], comments: 0,
    why: { reason: "No update for 3 working days. The release depends on it.", rule: "Stale after 3 working days", source: "Jira QA-19" },
  },
];

// ---------- Dashboard ----------
export const greeting = "Good morning, Ananya";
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
  { time: "14:00", title: "Release Readiness", with: "Zoya Sheikh, Rahul Verma, you", raise: { title: "Staging release pipeline", chip: "Blocked 1 day" } },
  { time: "16:30", title: "1:1 · Meghna Bose", with: "Meghna Bose, you", raise: null },
];
export const meetingSuggestion = "Kavya Menon is in your 11:00. Raise the PR #482 sign-off there instead of a nudge.";

export const teamSuggestion = "Zoya Sheikh has 2 not started and 1 blocked. Move “Load-test before release” to Rahul Verma, who has capacity.";

export const activity = [
  { time: "10:06", who: "VN", text: "pushed 2 commits to PR #482", src: "GitHub" as Source },
  { time: "09:52", who: "NR", text: "moved MOB-214 to In progress", src: "Jira" as Source },
  { time: "09:40", who: "PI", text: "asked for the enterprise demo date in #sales-team", src: "Slack" as Source },
  { time: "09:31", who: "ZS", text: "wrote “need access” on OPS-88", src: "Jira" as Source },
  { time: "09:15", who: "MB", text: "requested your sign-off on DES-41", src: "Jira" as Source },
  { time: "08:58", who: "AM", text: "merged PR #479 · Webhook retries", src: "GitHub" as Source },
];

export const yesterdayAssignments = [
  { task: "Webhook retries", who: "AM", progress: "2/3", pct: 67 },
  { task: "Mobile login A/B test", who: "RJ", progress: "1/4", pct: 25 },
  { task: "Load-test before release", who: "ZS", progress: "Not started", pct: 0 },
  { task: "Release notes 4.2", who: "RV", progress: "Done", pct: 100 },
];

// ---------- Item Details (PR #482) ----------
export const itemDetail = {
  id: "pr-482",
  aiSummary: "Rate-limit fix for the public API. Code review is done; it waits on Kavya Menon’s spec sign-off for 2 days and blocks 3 tasks.",
  freeSlot: "Kavya Menon and Vikram Nair are both free at 11:45 today.",
  opened: "Opened 10 Dec 2026 by Vikram Nair",
  subtasks: [
    { title: "Add token-bucket limiter", done: true },
    { title: "Spec sign-off from Kavya Menon", done: false },
    { title: "Load-test at 2× traffic", done: false },
    { title: "Update API docs", done: false },
  ],
  blocks: ["Partner API launch", "Mobile sync retry", "Usage dashboard"],
  timeline: [
    { when: "Today, 10:06", who: "VN", what: "pushed 2 commits" },
    { when: "13 Dec 2026, 16:20", who: "VN", what: "requested sign-off from Kavya Menon" },
    { when: "11 Dec 2026, 10:05", who: "AS", what: "assigned Vikram Nair (Owner) and Meghna Bose · marked Urgent" },
    { when: "10 Dec 2026, 09:12", who: "VN", what: "opened PR #482" },
  ],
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

// ---------- Snooze options ----------
export const snoozeOptions = ["Later today · 16:00", "Tomorrow · 09:00", "Next week · Mon 09:00"];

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
      { href: "/reviews", label: "Reviews", icon: "reviews", count: 4, badge: { bg: "#FFE3D6", fg: "#8A2A00" } },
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
export const pageMeta: Record<string, { title: string; action?: string; plus?: boolean }> = {
  "/": { title: "Dashboard", action: "Create Task", plus: true },
  "/feed": { title: "Priority Feed", action: "Create Task", plus: true },
  "/item": { title: "Item Details", action: "Mark Done" },
  "/search": { title: "Search", action: "Create Task", plus: true },
};
export const topBar = {
  searchPlaceholder: "Search tasks, reviews, people, logs",
  searchLabel: "Search",
  shortcut: "⌘K",
  bell: "Notifications",
  unread: true,
};
export const designedPage = {
  title: "Designed, not in this MVP.",
  body: "See the hi-fi designs.",
  back: "Back to Dashboard",
};
