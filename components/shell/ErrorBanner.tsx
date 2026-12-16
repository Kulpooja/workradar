"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/Button";
import { useToast } from "@/components/Toast";
import { errorBanner } from "@/data/mock-data";

/** Demo switch: add ?demo=error to any page URL to see the sync-error banner under the top bar. */
export function ErrorBanner() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const toast = useToast();
  if (params.get("demo") !== "error") return null;

  const retry = () => {
    const next = new URLSearchParams(params.toString());
    next.delete("demo");
    const qs = next.toString();
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
    toast(errorBanner.retryToast);
  };

  return (
    <div role="alert" className="flex shrink-0 items-center gap-3 rounded-card border border-[#F2D58A] bg-[#FFF8E6] px-4 py-2.5 text-[14px] text-[#6B4E00]">
      <WarningCircle size={20} weight="regular" aria-hidden className="shrink-0" />
      <p className="min-w-0 flex-1 font-medium">{errorBanner.text}</p>
      <Button variant="secondary" size="sm" onClick={retry}>{errorBanner.retry}</Button>
    </div>
  );
}
