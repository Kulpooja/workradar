// Saves onboarding answers. Always keeps a copy in the browser; also sends one row to Supabase
// when NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) is set. With no key, or if the call fails, it quietly does nothing more.
// Only roles and choices are sent, never names.

import type { OnboardingFlagKey } from "@/data/mock-data";

export type OnboardingAnswers = {
  status: "completed" | "skipped";
  lastStep: number;           // 1–4, the step the person was on when they finished or skipped
  tools: string[];            // tool ids marked connected (mock), e.g. ["slack", "jira"]
  roles: string[];            // one entry per team member, roles only
  flags: OnboardingFlagKey[]; // what they chose to flag
};

export const ONBOARDING_KEY = "workradar.onboarding.v1";

// The project URL is public. The anon key is public too but stays in an env var so it can be rotated.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bclgdeqhgkjitabxgwhr.supabase.co";
// New Supabase projects give a publishable key (sb_publishable_…); older ones give an anon JWT. Either works.
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const TABLE = "onboarding_responses";

/** One random id per browser, so repeat runs from the same visitor can be grouped. Not linked to a person. */
function visitorId(): string {
  try {
    const k = "workradar.visitor";
    let id = window.localStorage.getItem(k);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(k, id);
    }
    return id;
  } catch {
    return "unknown";
  }
}

export function supabaseEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export async function saveOnboarding(a: OnboardingAnswers): Promise<void> {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ ...a, savedAt: new Date().toISOString() }));
  } catch { /* private mode: ignore */ }

  if (!supabaseEnabled()) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: "POST",
      keepalive: true, // lets the request finish while the page moves to the Dashboard
      headers: {
        apikey: SUPABASE_ANON_KEY,
        // A publishable key is not a JWT, so it goes only in apikey. A legacy anon JWT also goes in Authorization.
        ...(SUPABASE_ANON_KEY.startsWith("sb_") ? {} : { Authorization: `Bearer ${SUPABASE_ANON_KEY}` }),
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      // Columns of public.onboarding_responses. Insert only: the anon key may not read rows back.
      body: JSON.stringify({
        session_id: visitorId(),
        roles: a.roles,
        connected_tools: a.tools,
        flags: a.flags,
        team_size: a.roles.length,
        completed: a.status === "completed",
      }),
    });
  } catch { /* offline or blocked: the UI never breaks */ }
}
