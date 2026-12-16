"use client";
// Loads the AI summary from /api/summary. Any failure becomes the counts fallback, so the strip never breaks.
import { useCallback, useEffect, useRef, useState } from "react";
import { fallbackSummary } from "@/data/mock-data";
import type { SummaryResponse } from "@/app/api/summary/route";

type State = { status: "loading" } | { status: "ready"; data: SummaryResponse };

const CLIENT_TIMEOUT_MS = 12000;
const localFallback: SummaryResponse = { task: "summary", text: fallbackSummary.headline, items: [], sources: fallbackSummary.sources, origin: "counts", isFallback: true };

// Remember a good answer while the tab is open, so moving between pages does not call the AI again.
// Only Regenerate and Retry ask again. Fallbacks are never remembered.
let remembered: SummaryResponse | null = null;

async function load(openIds: string[]): Promise<SummaryResponse> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS);
  try {
    const res = await fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ openIds }),
      signal: ctrl.signal,
    });
    if (!res.ok) return localFallback;
    const data = (await res.json()) as SummaryResponse;
    return typeof data?.text === "string" ? data : localFallback;
  } catch {
    return localFallback;
  } finally {
    clearTimeout(timer);
  }
}

export function useAiSummary(openIds: string[]) {
  const [state, setState] = useState<State>(remembered ? { status: "ready", data: remembered } : { status: "loading" });
  const ids = useRef(openIds);
  useEffect(() => {
    ids.current = openIds;
  });
  const run = useRef(0);

  // Ask the route and show the answer. The loading state is set by the caller (Regenerate / Retry) or is the starting state.
  const request = useCallback(async () => {
    const me = ++run.current;
    const data = await load(ids.current);
    if (me !== run.current) return; // a newer request replaced this one
    remembered = data.isFallback ? null : data;
    setState({ status: "ready", data });
  }, []);

  const refresh = useCallback(() => {
    setState({ status: "loading" });
    return request();
  }, [request]);

  useEffect(() => {
    if (!remembered) void request();
  }, [request]);

  return { state, refresh };
}
