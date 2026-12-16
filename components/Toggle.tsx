"use client";

/** On/off switch. Always pass a label for screen readers. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors duration-150 ${on ? "bg-flame hover:bg-flame-hover" : "bg-[#CFC3B3] hover:bg-[#BFB2A0]"}`}
    >
      <span
        aria-hidden
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 motion-reduce:transition-none ${on ? "translate-x-4" : "translate-x-0"}`}
      />
    </button>
  );
}
