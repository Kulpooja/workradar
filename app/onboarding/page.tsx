import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { onboardingPage as t } from "@/data/mock-data";

export const metadata: Metadata = { title: t.metaTitle, description: t.metaDescription };

// First-run setup. It sits outside the (app) shell: no sidebar until setup is done.
export default function OnboardingPage() {
  return <OnboardingFlow />;
}
