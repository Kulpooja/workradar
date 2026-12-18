"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { onboardingPage as t } from "@/data/mock-data";
import { ONBOARDING_KEY } from "@/lib/onboarding-save";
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

  if (state === "yes") return null;
  return <div aria-hidden className="fixed inset-0 z-50 bg-canvas" />;
}
