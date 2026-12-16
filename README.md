# WorkRadar

An AI web app for an Engineering Manager: Slack, Jira, GitHub and Email in one view. Mock data only. See `CLAUDE.md` for the build rules.

Run it with `npm run dev`, then open http://localhost:3000.

## AI setup

The Dashboard summary strip can use a live AI summary.

- **Where the key goes:** open `.env.local` in the project root and put your key after the equals sign: `ANTHROPIC_API_KEY=your-key-here`. Then restart `npm run dev`. `.env.local` is ignored by git, so the key is never committed. See `.env.local.example`.
- **Which model:** `claude-haiku-5-5`, up to 400 output tokens, 8 second timeout. It is called from one server route, `app/api/summary/route.ts`, with `docs/system-instruction.md` as the system prompt. The key stays on the server and is never sent to the browser.
- **No key:** the app uses cached AI answers from `data/ai-cached.json` (made with `docs/system-instruction.md`). They fill the summary strip, AI digest, Item Details, "Why it's flagged", Search, Assign pick, nudge drafts and meeting notes. With a key, the live summary replaces the cached one.
- **Cached file also missing or broken:** the app still works. The strip shows the counts line ("3 blocked · 2 due today · 1 review waiting on you"), a small "AI unavailable · showing counts" note and a Retry button.
