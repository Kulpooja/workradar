// Cached AI answers, generated once with docs/system-instruction.md and saved in data/ai-cached.json.
// They are used when there is no ANTHROPIC_API_KEY. With a key, the live summary replaces the cached one.
import cached from "@/data/ai-cached.json";
import { people } from "@/data/mock-data";

export const aiCached = cached;
export const cachedLabel = cached.meta.label; // "AI suggestion · cached"

type Keyed<T> = Record<string, T>;
const pick = <T,>(group: unknown, id: string): T | undefined => (group as Keyed<T>)[id];

export const cachedItemSummary = (id: string) => pick<string>(cached.item_summary, id);
export const cachedFlagReason = (id: string) => pick<string>(cached.flag_reason, id);
export const cachedCheck = (id: string) => pick<{ text: string; sources: string[] }>(cached.check_this, id);
export const cachedNudge = (id: string) => pick<{ to: string; text: string }>(cached.nudge_draft, id);

export type CachedBlocker = {
  headline: string;
  short: string;
  breakdown: { blocked_on: string; since: string; why_stuck: string; impact: string; sources: string[] };
};
export const cachedBlocker = (id: string) => pick<CachedBlocker>(cached.blockers, id);

/** The labelled rows of the Blocker breakdown, in the order the design shows them. */
export function blockerRows(b: CachedBlocker) {
  const d = b.breakdown;
  return [
    { label: "Blocked On", value: d.blocked_on },
    { label: "Since", value: d.since },
    { label: "Why Stuck", value: d.why_stuck },
    { label: "Impact", value: d.impact },
    { label: "Sources", value: d.sources.join(" · ") },
  ];
}

/** The AI pick for the Assign drawer: the item's own entry, or the default. Returns a person id. */
export function cachedAssign(id: string) {
  const all = cached.assign_suggest as Keyed<{ to: string; why: string; source_ref: string }>;
  const s = all[id] ?? all.default;
  const who = Object.values(people).find((p) => p.name === s.to)?.id;
  return who ? { who, reason: s.why, source: s.source_ref } : undefined;
}

export const cachedAgenda = (time: string) => pick<string | null>(cached.agenda, time) ?? null;
export const cachedMeetingSuggestion = cached.agenda.suggestion;
export const cachedSearch = { text: cached.search.text, sources: cached.search.sources };
export const cachedDigest = cached.digest.text;
export const nudgeLimits = cached.nudge_draft.limits;
