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
  /** "live" = the AI just answered, "cached" = saved answer from data/ai-cached.json, "counts" = plain counts. */
  origin: "live" | "cached" | "counts";
  /** True only for the plain counts line (no live answer and no cached answer). */
  isFallback: boolean;
  /** Short explanation for the cached "Check this" chip. */
  checkText?: string;
};

function fallback(): SummaryResponse {
  return { task: "summary", text: fallbackSummary.headline, items: [], sources: fallbackSummary.sources, origin: "counts", isFallback: true };
}

/** The saved answer from data/ai-cached.json. Returns null if the file is missing or broken. */
async function cachedSummary(): Promise<SummaryResponse | null> {
  try {
    const raw = await readFile(path.join(process.cwd(), "data", "ai-cached.json"), "utf8");
    const data = JSON.parse(raw);
    const s = data?.summary;
    if (typeof s?.text !== "string" || !s.text.trim()) return null;
    const checks = data.check_this ?? {};
    const known = new Set(feed.map((f) => f.id));
    const items: SummaryItem[] = (Array.isArray(s.items) ? s.items : [])
      .filter((x: SummaryItem) => x && known.has(x.id))
      .map((x: SummaryItem) => ({ ...x, needs_check: !!checks[x.id]?.needs_check }));
    const sources = [...new Set(items.map((x) => x.source_ref).filter((x): x is string => !!x))];
    const firstCheck = items.find((x) => x.needs_check);
    return {
      task: "summary",
      text: s.text.trim(),
      items,
      sources: sources.length ? sources : fallbackSummary.sources,
      origin: "cached",
      isFallback: false,
      checkText: firstCheck ? checks[firstCheck.id]?.text : undefined,
    };
  } catch {
    return null;
  }
}

/** Live answer failed or there is no key: use the cached answer, and only then the counts. */
async function cachedOrFallback(): Promise<SummaryResponse> {
  return (await cachedSummary()) ?? fallback();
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
      origin: "live",
      isFallback: false,
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return Response.json(await cachedOrFallback());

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
    return Response.json(parse(raw) ?? (await cachedOrFallback()));
  } catch {
    // Never log the key or the request. A short note is enough.
    console.warn("[summary] AI call failed; using the cached answer.");
    return Response.json(await cachedOrFallback());
  }
}
