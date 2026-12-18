"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { onboardingPage as t } from "@/data/mock-data";
import { ONBOARDING_KEY, SAVE_STATUS_KEY } from "@/lib/onboarding-save";
import { useProfile } from "@/lib/profile";

const noop = () => () => {};
const hasOnboarded = () => { try { return window.localStorage.getItem(ONBOARDING_KEY) ? "yes" : "no"; } catch { return "yes"; } };

/** On the Dashboard only: a first-time visitor goes to /onboarding; a repeat visitor stays.
 *  Covers the Dashboard until the check is done, so a first-timer never sees it flash. */
export function FirstRunGate() {
  const router = useRouter();
  const toast = useToast();
  const profile = useProfile();
  const state = useSyncExternalStore(noop, hasOnboarded, () => "unknown");

  useEffect(() => {
    if (state === "no") { router.replace("/onboarding"); return; }
    if (state === "yes" && new URLSearchParams(window.location.search).get("welcome") === "1") {
      toast(t.doneToast(profile.first));
      router.replace("/");
    }
  }, [state, router, toast, profile.first]);

  if (state === "yes") return <SaveDebug />;
  return <div aria-hidden className="fixed inset-0 z-50 bg-canvas" />;
}

/** Only with ?debug=save: shows the result of the last Supabase save, to check the setup. Hidden for everyone else. */
function SaveDebug() {
  const value = useSyncExternalStore(noop, () => {
    try {
      if (new URLSearchParams(window.location.search).get("debug") !== "save") return null;
      return window.localStorage.getItem(SAVE_STATUS_KEY) ?? "nothing saved yet";
    } catch { return null; }
  }, () => null);
  if (!value) return null;
  return <p className="fixed bottom-4 left-4 z-50 rounded-chip bg-espresso px-3 py-1.5 text-[12px] text-white">Supabase: {value}</p>;
}
