# WorkRadar build prompts, one step at a time

## The routine for every step (read before each one)
0. **First time only:** at the bottom of the Claude chat panel, click the mode name and choose **Auto** (or "Accept edits"). Then Claude Code stops asking you to approve each command.
1. **Start a fresh session.** In the Claude chat panel, type `/clear` and press Enter. One step per session keeps your usage limit healthy.
2. **Check the model says Sonnet.** If not, type `/model` and pick Sonnet.
3. **Copy the whole prompt** for the step (everything inside the grey box) and paste it into the chat panel.
4. Claude Code builds it on its own. You don't need to type or approve any commands. If it ever asks "Allow?", choose the option that **always allows** for this project.
5. When it finishes, **look at the app** in the browser (http://localhost:3000) next to the design screenshot.
6. If something is off, send **one** message with all the fixes together (example: "Title should be 24px. Chip gap 6px. Card padding 20px.").
7. When it looks right, type: `Commit this step` and Claude Code saves a checkpoint.
8. Tell Claude (in claude.ai) "Step N done", plus a screenshot if you want a second pair of eyes.

**To see the app running:** in Step 1, Claude Code starts it for you. If it ever stops, type in the chat panel: `Start the dev server`.

---

## Step 1 · Set up the project and design tokens
```
Read CLAUDE.md fully first. Then set up the project in THIS folder (don't create a subfolder):
- Next.js (App Router) + TypeScript + Tailwind CSS, using npm
- Install @phosphor-icons/react and @anthropic-ai/sdk
- Load the Outfit font (400, 500, 600) with next/font/google
- Put every design token from CLAUDE.md into the Tailwind config and app/globals.css
- Keep my existing files: CLAUDE.md, PROMPTS.md, data/, components/icons.tsx, docs/, design/
- Set up git (git init) with a sensible .gitignore (include .env.local)
- Create .env.local.example containing: ANTHROPIC_API_KEY=
- Make the home page a simple canvas-coloured page that says "WorkRadar · setup works" in Outfit
- Start the dev server and tell me the URL
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 2 · Build the components (test page only)
```
Read CLAUDE.md. Build the reusable components exactly as specified in its "Components" and "Feed card" sections, in components/:
Button (primary, secondary, icon), Card, Chip (priority, blocked and status styles), AIBox (uses Sparkle from components/icons.tsx), Avatar and AvatarStack, Drawer, Toast with Undo, FeedCard (with the hover "Why it's flagged" popover inside the card and the ⋯ menu).
Use data from data/mock-data.ts only.
Make a test page at /dev/components that shows every component and every chip style, plus all 6 feed cards from mock data.
Every clickable item needs a hover state and a visible focus ring. Respect prefers-reduced-motion.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```
Check: open http://localhost:3000/dev/components next to design/feed.png. Fix the components NOW, before any screen; every screen reuses them.

## Step 3 · App shell: sidebar, top bar and routes
```
Read CLAUDE.md "Layout". Build the app shell used by every page: the 248px espresso sidebar (logo, Work and Records groups with counts, Settings, Ananya Shah's profile card at the bottom), and the white top-bar card (page title, search field with ⌘K hint, bell icon button, one contextual primary button on the right).
Routes: / (Dashboard), /feed (Priority Feed), /item/[id] (Item Details), /search (Search).
Every other sidebar link (To Do, Reviews, Assigned, Blocked, Logs, Reports, Settings) opens one shared page that says "Designed, not in this MVP. See the hi-fi designs." with a Back to Dashboard button.
The active sidebar item is highlighted. Match design/dashboard.png for the shell only; leave page bodies empty for now.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 4 · Dashboard
```
Read CLAUDE.md. Build the Dashboard body at / to match design/dashboard.png, using data/mock-data.ts:
- Header: date, "Good morning, Ananya", two pills: peach "Next: Product Sync at 11:00 · in 48 min" (bg #FFE3D6, border #FF9F7A, text #8A2A00) and green "4 tools synced 6 min ago" (bg #DDF5E6, border #8EDDB0, text #17663A)
- AIBox "AI SUMMARY" showing fallbackSummary for now (headline, top blocker, source names, a "View Blockers" link to /feed)
- Priority Feed section: the top 3 FeedCards with "See All" → /feed
- Team suggestion card using teamSuggestion with a "Reassign" secondary button (shows a toast with Undo; nothing else changes)
- Right rail (360px): Today's Meetings (Google Calendar, "Raise:" lines with chips, the meetingSuggestion in a small AI note), Today's Activity, Yesterday's Assignments with progress bars
Top-bar primary button: "Create Task" (for now it shows a toast "Create Task is designed, not in this MVP").
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 5 · Priority Feed
```
Read CLAUDE.md. Build /feed to match design/feed.png: all 6 FeedCards from mock data in ranked order, tabs All / Blocked / Due Today / Reviews with counts, and checkbox selection with a bulk bar (Assign, Snooze, Mark Done).
Card clicks open /item/[id]. The info-icon popover and ⋯ menu work as in CLAUDE.md.
Top-bar primary button on this page: "Create Task" (same toast as the Dashboard).
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 6 · Item Details
```
Read CLAUDE.md. Build /item/[id] to match design/item.png. Use itemDetail for pr-482; for other ids, show the feed item's data with a shorter layout (no subtasks).
- Header: source tile, chips ("Blocked 2 days" and "P1 · Blocks 3 tasks"), title, "GitHub · PR #482 · Opened 10 Dec 2026 by Vikram Nair"
- AIBox: AI SUMMARY + WHY IT'S FLAGGED + the free-slot line with two buttons "Nudge Kavya Menon" and "Book 15-Min Slot" (the second shows a toast "Calendar booking is designed, not in this MVP")
- Subtasks checklist, "Blocks" list, details panel (owner, assignees, due date, source), activity timeline
- Action bar: Assign, Mark Done, Snooze (wired in step 8; for now buttons only)
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 7 · Search
```
Read CLAUDE.md. Build /search to match design/search.png using searchDemo:
- The search field pre-filled with "what is vikram stuck on"
- "Understood as:" chips "Person: Vikram Nair ×" and "Status: Blocked ×". Removing a chip widens the results and shows a toast with Undo.
- AIBox "AI ANSWER" with the answer, its sources, "Nudge Kavya Menon" and "Open Item" buttons
- Working tabs All / Tasks / People / Logs with counts and an orange underline on the active tab
- Left filter panel 185px wide (Status checkboxes with only Blocked checked)
Typing in the top-bar search and pressing Enter (or ⌘K) goes to /search.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 8 · Assign, Mark Done, Snooze, with Undo
```
Read CLAUDE.md. Wire the three actions everywhere they appear (feed card ⋯ menu, feed bulk bar, Item Details action bar), sharing one in-memory store (React context):
- Assign: opens the Drawer "Assign Task" with a people list (search, multi-select, first pick is Owner ★, an AI-suggested person marked "AI Pick"), then "Assign" → toast "Assigned to <name> + N" with Undo
- Mark Done: item shows a "Done" chip and moves to the bottom of the feed → toast with Undo
- Snooze: small menu with snoozeOptions → item shows "Snoozed · <time>" and hides from the Dashboard feed → toast with Undo
Undo restores the exact previous state. The sidebar counts update.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## Step 9 · Live AI summary (with fallback)
```
Read CLAUDE.md "AI behaviour" and docs/system-instruction.md. Build app/api/summary/route.ts:
- Send docs/system-instruction.md as the system prompt, and the feed items from mock data as the user message, asking for the "summary" job
- Model claude-haiku-5-5, max 400 output tokens; ask for JSON with headline, topBlocker and sources
- If ANTHROPIC_API_KEY is missing, the call fails, or the JSON is invalid, return fallbackSummary
The Dashboard AIBox calls this route on load: show a shimmer loading state first; if the answer is the fallback, show a small "AI unavailable · showing counts" note with a Retry icon button.
Never expose the key to the browser.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```
Before this step: put your key in a file called `.env.local` (copy `.env.local.example`, paste the key after the `=`). Never paste the key into the chat.

## Step 10 · Empty and error states, then a final polish pass
```
Read CLAUDE.md. Add:
- Empty state on /feed when every item is done or snoozed: "You're all caught up" with a short line and a "View Done Items" secondary button (match design/empty.png)
- Error state when a tool fails to sync: a banner "Jira didn't sync. Showing data from 10:06." with Retry (add a ?demo=error URL switch so I can show it in the video; match design/error.png)
- A 404 page in the same style
Then do a polish pass on all pages: consistent spacing, hover and focus states, Title Case labels, no console errors, works at 1280px and 1440px wide.
Build it straight away: run every command and install yourself, don't ask me to run or approve anything. At the end, give me a short summary in plain words and list the files you changed.
```

## After step 10: go live
Ask Claude (in claude.ai) for the Vercel steps. They're the same as BillBuddy, plus adding ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables.
