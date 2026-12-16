# WorkRadar — build rules (read this every session)

WorkRadar is an AI web app for an **Engineering Manager**. It brings team work from Slack, Jira, GitHub and Email into one view and answers four questions:
1. What is my top work today?
2. What happened today?
3. What needs my attention now?
4. Who is blocked?

This is a course MVP. Mock data is fine. Hi-fi designs live in `design/` (screenshots). Match them closely.

## How to work with me
- I'm a designer and PM, not a developer. **Run every command and install yourself.** Never ask me to type terminal commands, and don't ask for approval on routine steps.
- Explain what you did in plain words, briefly.
- Build one step at a time. At the end, **list every file you created or changed**.
- Don't add libraries beyond the stack below without asking.
- All text and data come from `data/mock-data.ts`. Never hard-code copy in components.
- If a screenshot and this file disagree, **this file wins** for exact values.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS
- Icons: `@phosphor-icons/react` (regular weight, 18–20px). The AI sparkle icon comes from `components/icons.tsx`. Don't use any other icon for AI.
- Font: **Outfit** through `next/font/google`, weights 400, 500 and 600
- AI: `@anthropic-ai/sdk` in **one** server route, `app/api/summary/route.ts`. Read the key from `process.env.ANTHROPIC_API_KEY`. If the key is missing or the call fails, return `fallbackSummary` from mock data. The UI must never break.
- State: React context plus `useState`, in memory. No database.
- **Don't use shadcn/ui** or any component kit. Build the small components below by hand so they match the design.

## Design tokens (put them in `tailwind.config` and `app/globals.css`)
| Token | Value | Use |
|---|---|---|
| espresso | #1C1612 | sidebar, main text |
| canvas | #FAF6F0 | page background |
| card | #FFFFFF | cards and drawers |
| line | #E8DFD2 | card border |
| line-strong | #DCD2C3 | inputs, secondary buttons |
| text-2 | #6E645B | secondary text |
| text-3 | #3D352E | icons, tile icons |
| tile | #F3EEE6 | icon tiles |
| flame | #D23E00 | **actions only** (primary buttons, links, active tab underline) |
| flame-hover | #B33500 | primary hover |
| flame-wash | #FFF1EA | secondary button hover background |
| ai-bg | #EAF4FF | AI box background |
| ai-line | #C9E2FF | AI box border |
| ai-icon | #1E6FD9 | AI icon tile |

- Radius: cards 12px, drawers 16px, buttons and inputs 8px, chips 6px, pills 16px
- Text: page title 24px/600 · card title 16–18px/600 · body 14px · meta 12–13px · Title Case for UI labels ("Create Task", "Mark Done")
- Spacing: page padding 16px · gap between cards 16px · card padding 16–20px

## Layout (desktop, 1440px wide)
- **Sidebar**: 248px wide, espresso, radius 16px, padding 20px 16px. Logo "WorkRadar", groups **Work** (Dashboard, To Do, Reviews [4], Assigned, Blocked [3]) and **Records** (Logs, Reports), then Settings. Ananya Shah's profile card at the bottom.
- **Top bar**: a white card. Page title, search field "Search tasks, reviews, people, logs" with a ⌘K hint, bell icon, and **one contextual primary button** on the right (Dashboard: "Create Task").
- **Main area** scrolls. The right rail is 360px on the Dashboard.

## Components (build these first, in `components/`)
- **Button**: primary = flame background, white text, height 40px, radius 8px, hover flame-hover. Secondary = white, 1px line-strong border, hover flame-wash background and #8F2A00 text. Icon button = 32×32px, 1px #D6CBBB border, radius 8px.
- **Card**: white, 1px line border, radius 12px.
- **Chip** (status and priority badges), with three styles:
  - **Priority** (text starts with "P1"): fill #FDE8DA, text #9A3A06, **no border**, 5px dot in #D23E00.
  - **Blocked**: fill #FFEDEB, text #A1170F, 1px border in the text colour at 38% opacity, dot in the text colour.
  - **Every other status** (In Review, Done, Waiting, Stale, Snoozed, Free 11:45, AI Pick…): white fill, text in the status colour, 1px border in that colour at 38%, dot in that colour.
  - All chips: 12px/500, sentence case ("Blocked 2 days"), padding 3px 8px, radius 6px, 5px dot before the text, gap 5px.
  - Status colours: In Review #0E3A66 · Done #17663A · Waiting #6B4E00 · Stale #4F463E · Snoozed #4F463E · AI Pick #0E3A66
- **AIBox**: ai-bg background, 1px ai-line border, radius 12px. A 32px ai-icon tile with the white sparkle (centred). Label "AI SUMMARY" 12px/600, letter-spacing .04em. Every AI box ends with the small note "AI suggestion · you decide".
- **Avatar**: 28px circle, 2px white ring, initials 11px/600. The colours are in mock data.
- **Drawer**: slides in from the right, 460px wide, top/right/bottom 16px, radius 16px, white, backdrop rgba(28,22,18,.35). Opens in 0.3s, closes in 0.22s, closes on Esc and on a backdrop click.
- **Toast**: bottom centre, espresso background, white text, an **Undo** link in flame. Stays 5s.
- **Hover rule**: every clickable item has a visible hover and a focus ring (2px flame outline at 2px offset). Respect `prefers-reduced-motion`.

## Feed card (the most important component)
Source tile, then chip(s), then title (16px/600), then two meta lines (icon, label, value), then avatars, progress ("1/4") and comment count. Top-right has an **info icon** and a **⋯ menu**.
- **Info icon, on hover or focus**: a popover **inside the card** (left 12px, right 12px, top 56px) titled "WHY IT'S FLAGGED". It shows the reason, the Rule, "Source · synced 6 min ago", "AI suggestion · you decide" and an "Open Details" link.
- **⋯ menu**: Assign, Mark Done, Snooze, Book 15-Min Slot (blocked items only), Open in <source>.

## AI behaviour (short version; the full text is `docs/system-instruction.md`)
- The AI **suggests**. The manager **decides**. The AI never assigns, closes or messages anyone by itself.
- Every AI claim names its source (tool plus item ID).
- If data is missing, say so. Never guess.
- The full system instruction is sent as the `system` prompt of the summary route. Model: `claude-haiku-5-5` (cheap and fast). Max 400 output tokens.

## Scope
**Build (MVP):** Dashboard · Priority Feed · Item Details · Search · Empty and error states · Assign, Mark Done and Snooze, each with Undo · Book 15-Min Slot (calendar booking drawer, with Undo) · the live AI summary with fallback.
**Designed but not built:** Reports, Logs, Settings, Profile, Notifications, Reviews, Assigned. Their sidebar links go to a simple "Designed, not in this MVP" page.

## Cast (always use full names)
Ananya Shah (Engineering Manager, "you") · Kavya Menon (Product Manager) · Vikram Nair · Ishita Roy · Arjun Mehta · Nandini Rao · Rahul Verma · Tanvi Sharma · Rohan Joshi · Meghna Bose · Priya Iyer (Sales).
"Today" is **Tuesday, 15 Dec 2026, 10:12**. Dates look like "15 Dec 2026".
