import type { ReactNode } from "react";
import { Sparkle } from "./icons";
import { ui } from "@/data/mock-data";

/** Blue AI box. Always ends with "AI suggestion · you decide". */
export function AIBox({
  children,
  className = "",
  label = ui.ai.label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={`flex gap-3 rounded-card border border-ai-line bg-ai-bg p-4 ${className}`}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-ai-icon text-white">
        <Sparkle size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold tracking-[.04em] text-espresso">{label}</p>
        <div className="mt-1 text-[14px] leading-5 text-espresso">{children}</div>
        <p className="mt-2 text-[12px] text-text-2">{ui.ai.note}</p>
      </div>
    </div>
  );
}
