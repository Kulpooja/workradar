"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { actionCopy, snoozeOptions } from "@/data/mock-data";

/** The list of snooze choices. Used inside the card menu and inside SnoozeButton's popover. */
export function SnoozeOptions({ onPick }: { onPick: (option: string) => void }) {
  return (
    <>
      <p className="px-3 pb-1 pt-2 text-[12px] font-medium text-text-2">{actionCopy.snoozeMenuLabel}</p>
      {snoozeOptions.map((o) => (
        <button
          key={o}
          role="menuitem"
          type="button"
          onClick={() => onPick(o)}
          className="block w-full cursor-pointer rounded-chip px-3 py-2 text-left text-[14px] text-espresso hover:bg-flame-wash hover:text-[#8F2A00]"
        >
          {o}
        </button>
      ))}
    </>
  );
}

/** A secondary button that opens the small snooze menu below it. */
export function SnoozeButton({
  onPick,
  disabled,
  title,
  children,
  className = "",
}: {
  onPick: (option: string) => void;
  disabled?: boolean;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <Button
        variant="secondary"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-disabled={disabled}
        title={title}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={className}
      >
        {children}
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-56 rounded-control border border-line bg-white p-1 shadow-[0_8px_24px_rgba(28,22,18,.12)]">
          <SnoozeOptions onPick={(o) => { setOpen(false); onPick(o); }} />
        </div>
      )}
    </div>
  );
}
