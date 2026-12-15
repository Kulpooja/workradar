import type { CSSProperties } from "react";
import { people } from "@/data/mock-data";

/** 28×28 circle (border-box), 2px white border, initials 11px/600 centred. Colours come from mock data. */
export function Avatar({
  id,
  className = "",
  style,
}: {
  id: string;
  className?: string;
  style?: CSSProperties;
}) {
  const p = people[id];
  if (!p) return null;
  return (
    <span
      title={p.name}
      aria-label={p.name}
      role="img"
      className={`relative box-border flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold leading-none tracking-normal whitespace-nowrap ${className}`}
      style={{ backgroundColor: p.bg, color: p.fg, ...style }}
    >
      {p.id}
    </span>
  );
}

/** Overlapping avatars: only the 2px white borders overlap (margin-left -4px). First avatar on top. */
export function AvatarStack({ ids }: { ids: string[] }) {
  return (
    <span className="isolate flex items-center">
      {ids.map((id, i) => (
        <Avatar
          key={id}
          id={id}
          className={i > 0 ? "-ml-1" : ""}
          style={{ zIndex: Math.max(1, Math.min(5, ids.length - i)) }}
        />
      ))}
    </span>
  );
}
