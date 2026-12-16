// The one place the live AI is called. The key stays on the server.
// If anything goes wrong (no key, error, timeout, bad JSON) we return fallbackSummary, so the UI never breaks.
import { readFile } from "node:fs/promises";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { blockedInfo, fallbackSummary, feed, me, people, teamRules, type FeedItem } from "@/data/mock-data";


const MODEL = "claude-haiku-5-5";
const MAX_TOKENS = 400;
const TIMEOUT_MS = 8000;
const NOW_ISO = "2026-12-15T10:12+05:30";

export type SummaryItem = { id: string; rank?: number; status_label?: string; reason?: string; waiting_on?: string; source_ref?: string; needs_check?: boolean };
export type SummaryResponse = {
  task: "summary";
  text: string;
  items: SummaryItem[];
  breakdown?: Record<string, unknown>;
  /** Source names to show on hover. */
  sources: string[];
  isFallback: boolean;
};

function fallback(): SummaryResponse {
  return { task: "summary", text: fallbackSummary.headline, items: [], sources: fallbackSummary.sources, isFallback: true };
}

/** One work item in the shape the instruction describes. Built on the server from mock data only. */
function toPayloadItem(i: FeedItem) {
  const meta = (icon: string) => i.meta.find((m) => m.icon === icon)?.value ?? null;
  return {
    id: i.id,
    source: i.src.toLowerCase(),
    source_ref: `${i.src} ${i.ref}`,
    title: i.title,
    status: i.chip,
    owner: people[i.owner]?.name ?? null,
    waiting_on: meta("wait"),
    due: meta("due"),
    blocks: blockedInfo[i.id]?.blocking ?? 0,
    why_stuck: i.why.stuck ?? null,
    flag_reason: i.why.reason,
  };
}

/** Pull the JSON object out of the reply, even if the model wrapped it in a code fence. */
function parse(raw: string): SummaryResponse | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(raw.slice(start, end + 1));
    if (data?.task !== "summary" || typeof data.text !== "string" || !data.text.trim()) return null;
    const known = new Set(feed.map((f) => f.id));
    const items: SummaryItem[] = Array.isArray(data.items)
      ? data.items.filter((x: unknown): x is SummaryItem => !!x && typeof x === "object" && typeof (x as SummaryItem).id === "string" && known.has((x as SummaryItem).id))
      : [];
    const sources = [...new Set(items.map((x) => x.source_ref).filter((x): x is string => typeof x === "string" && !!x))];
    return {
      task: "summary",
      text: data.text.trim(),
      items,
      breakdown: data.breakdown && typeof data.breakdown === "object" ? data.breakdown : undefined,
      sources: sources.length ? sources : fallbackSummary.sources,
      isFallback: false,
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return Response.json(fallback());

  try {
    // The browser may say which items are still open (so Mark Done and Snooze count). It can only pick ids; the text always comes from mock data.
    const body = await req.json().catch(() => ({}));
    const openIds: unknown = body?.openIds;
    const items = (Array.isArray(openIds) ? feed.filter((f) => openIds.includes(f.id)) : feed).map(toPayloadItem);

    const system = await readFile(path.join(process.cwd(), "docs", "system-instruction.md"), "utf8");
    const payload = {
      task: "summary",
      now: NOW_ISO,
      manager: { name: me.name, role: me.role },
      items,
      rules: teamRules,
      response_limits: 'JSON only. "text" is one line under 20 words. "items" lists at most 3 items, only the ones behind the summary, each with id, source_ref and needs_check. Skip "breakdown" unless it fits in the token limit.',
    };

    const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
    const msg = await client.messages.create(
      { model: MODEL, max_tokens: MAX_TOKENS, system, messages: [{ role: "user", content: JSON.stringify(payload) }] },
      { timeout: TIMEOUT_MS, maxRetries: 0 },
    );
    const raw = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return Response.json(parse(raw) ?? fallback());
  } catch {
    // Never log the key or the request. A short note is enough.
    console.warn("[summary] AI call failed; using the counts fallback.");
    return Response.json(fallback());
  }
}
