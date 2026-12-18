"use client";
// The person's own name and email, typed on the onboarding Welcome step. Kept in this browser only, never sent anywhere.
import { useSyncExternalStore } from "react";
import { me } from "@/data/mock-data";

export const PROFILE_KEY = "workradar.profile.v1";
export type Profile = { name: string; email: string };

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}
const read = () => { try { return window.localStorage.getItem(PROFILE_KEY); } catch { return null; } };

export function saveProfile(p: Profile) {
  try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}

/** The saved profile, or the demo persona (Ananya Shah) when nobody has onboarded in this browser. */
export function useProfile(): Profile & { initials: string; first: string; line2: string } {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  let p: Profile = { name: me.name, email: "" };
  if (raw) {
    try {
      const d = JSON.parse(raw);
      if (d && typeof d.name === "string" && d.name.trim()) p = { name: d.name.trim(), email: typeof d.email === "string" ? d.email.trim() : "" };
    } catch { /* bad value: keep the default */ }
  }
  const parts = p.name.split(/\s+/).filter(Boolean);
  const initials = ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  // Second line on the profile card: their email, or the demo persona's role.
  return { ...p, initials, first: parts[0] ?? p.name, line2: p.email || me.role };
}
