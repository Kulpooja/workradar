"use client";
import { useEffect, useRef } from "react";
import { Check, Minus } from "@phosphor-icons/react";

/** 18px checkbox on a real <input>. `checked` can be true, false or "mixed" (some selected).
 *  Empty = bordered box · mixed = white dash on flame · checked = white tick on flame. */
export function Checkbox({
  checked,
  onChange,
  label,
  className = "",
}: {
  checked: boolean | "mixed";
  onChange: () => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const mixed = checked === "mixed";
  const on = checked !== false;

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);

  return (
    <span className={`relative inline-flex h-[18px] w-[18px] shrink-0 ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        checked={checked === true}
        aria-checked={mixed ? "mixed" : checked}
        aria-label={label}
        onChange={onChange}
        className={`peer m-0 h-[18px] w-[18px] cursor-pointer appearance-none rounded-[5px] border transition-colors ${
          on ? "border-flame bg-flame" : "border-[#B9AC9B] bg-white hover:border-flame"
        }`}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-white">
        {mixed ? <Minus size={12} weight="bold" /> : checked ? <Check size={12} weight="bold" /> : null}
      </span>
    </span>
  );
}
