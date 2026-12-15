"use client";
import { useEffect, useRef, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";

/** Toolbar filter chip: 32px, 1px #CFC3B3 border, 16px radius, small icon, opens a small menu. */
export function FilterChip({
  icon,
  label,
  value,
  options,
  onPick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  options: string[];
  onPick: (option: string) => void;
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
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-pill border border-[#CFC3B3] bg-white px-3 text-[13px] font-medium text-espresso transition-colors hover:bg-flame-wash hover:text-[#8F2A00]"
      >
        <span className="text-text-3">{icon}</span>
        {label}: {value}
        <CaretDown size={12} className="text-text-2" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-9 z-30 min-w-[160px] rounded-control border border-line bg-white p-1 shadow-[0_8px_24px_rgba(28,22,18,.12)]">
          {options.map((o) => (
            <button
              key={o}
              role="menuitem"
              type="button"
              onClick={() => { setOpen(false); onPick(o); }}
              className={`block w-full cursor-pointer rounded-chip px-3 py-2 text-left text-[14px] hover:bg-flame-wash hover:text-[#8F2A00] ${o === value ? "font-semibold" : ""}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
