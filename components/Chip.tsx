// Three styles: Priority ("P1…"), Blocked ("Blocked…"), and every other status.
const STATUS_COLORS: [string, string][] = [
  ["in review", "#0E3A66"],
  ["done", "#17663A"],
  ["connected", "#17663A"],
  ["waiting", "#6B4E00"],
  ["stale", "#4F463E"],
  ["snoozed", "#4F463E"],
  ["ai pick", "#0E3A66"],
  ["slot booked", "#17663A"],
  ["current", "#4F463E"],
  ["nudged", "#0E3A66"],
  ["unblocked", "#17663A"],
  ["free", "#0E3A66"],
];

const BLOCKED = "#A1170F";
const alpha38 = (hex: string) => `${hex}61`; // 38% opacity

export function Chip({ children }: { children: string }) {
  const text = children;
  const lower = text.toLowerCase();
  const isPriority = text.startsWith("P1");
  const isBlocked = lower.startsWith("blocked");

  let fill = "#FFFFFF";
  let color = "#4F463E";
  let dot = color;
  let border: string | undefined;

  if (isPriority) {
    fill = "#FDE8DA";
    color = "#9A3A06";
    dot = "#D23E00";
  } else if (isBlocked) {
    fill = "#FFEDEB";
    color = BLOCKED;
    dot = color;
    border = alpha38(color);
  } else {
    color = STATUS_COLORS.find(([k]) => lower.startsWith(k))?.[1] ?? color;
    dot = color;
    border = alpha38(color);
  }

  return (
    <span
      className="inline-flex items-center gap-[5px] rounded-chip px-2 py-[3px] text-[12px] font-medium leading-4 whitespace-nowrap"
      style={{
        backgroundColor: fill,
        color,
        border: border ? `1px solid ${border}` : "1px solid transparent",
      }}
    >
      <span aria-hidden className="h-[5px] w-[5px] shrink-0 rounded-full" style={{ backgroundColor: dot }} />
      {text}
    </span>
  );
}
