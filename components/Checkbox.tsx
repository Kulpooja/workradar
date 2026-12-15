import { Check, Minus } from "@phosphor-icons/react";

/** 18px checkbox. `checked` can be true, false or "mixed" (some selected). */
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
  const on = checked !== false;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border transition-colors ${
        on ? "border-flame bg-flame text-white" : "border-[#B9AC9B] bg-white hover:border-flame"
      } ${className}`}
    >
      {checked === "mixed" ? <Minus size={12} weight="bold" /> : checked ? <Check size={12} weight="bold" /> : null}
    </button>
  );
}
