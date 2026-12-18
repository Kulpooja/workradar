// Saves onboarding answers. Always keeps a copy in the browser; also sends one row to Supabase
// when NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) is set. With no key, or if the call fails, it quietly does nothing more.
// Sends the visitor's own name and email (they typed them on Welcome, with a note saying they're saved),
// plus their choices. Team members' names are never sent, only their roles.

import type { OnboardingFlagKey } from "@/data/mock-data";

export type OnboardingAnswers = {
  status: "completed" | "skipped";
  lastStep: number;           // 1–4, the step the person was on when they finished or skipped
  tools: string[];            // tool ids marked connected (mock), e.g. ["slack", "jira"]
  roles: string[];            // one entry per team member, roles only
  flags: OnboardingFlagKey[]; // what they chose to flag
  fullName: string;           // the visitor's own name
  email: string;              // the visitor's own email
};

export const ONBOARDING_KEY = "workradar.onboarding.v1";
/** Result of the last Supabase save, for checking the setup (shown on the Dashboard with ?debug=save). */
export const SAVE_STATUS_KEY = "workradar.onboarding.save";
const note = (v: string) => { try { window.localStorage.setItem(SAVE_STATUS_KEY, `${v} · ${new Date().toISOString()}`); } catch { /* ignore */ } };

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
    // The local copy is only the "has onboarded" flag and choices; the name and email live in the profile key.
    const { fullName: _n, email: _e, ...choices } = a; // eslint-disable-line @typescript-eslint/no-unused-vars
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ ...choices, savedAt: new Date().toISOString() }));
  } catch { /* private mode: ignore */ }

  if (!supabaseEnabled()) { note("no key"); return; }
  const row = {
    session_id: visitorId(),
    full_name: a.fullName,
    email: a.email,
    roles: a.roles,
    connected_tools: a.tools,
    flags: a.flags,
    team_size: a.roles.length,
    completed: a.status === "completed",
  };
  try {
    const res = await insert(row);
    if (res.ok) { note(`saved ${res.status}`); return; }
    // If the full_name or email column isn't in the table yet, still save the rest.
    if (res.status === 400) {
      const { full_name: _n, email: _e, ...rest } = row; // eslint-disable-line @typescript-eslint/no-unused-vars
      const r2 = await insert(rest);
      note(r2.ok ? `saved without name and email (first try ${res.status})` : `failed ${res.status}, then ${r2.status} ${await why(r2)}`);
      return;
    }
    note(`failed ${res.status} ${await why(res)}`);
  } catch { note("network error"); /* offline or blocked: the UI never breaks */ }
}

/** Supabase's own error code and message, so ?debug=save shows why a save failed. */
async function why(res: Response) {
  try { return (await res.text()).slice(0, 220); } catch { return ""; }
}

function insert(row: Record<string, unknown>) {
  return fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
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
      body: JSON.stringify(row),
    });
}
