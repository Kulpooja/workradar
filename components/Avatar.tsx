import type { CSSProperties } from "react";
import { people } from "@/data/mock-data";

/** 28px circle, 2px white ring, initials 11px/600. Colours come from mock data.
 *  `tucked` = sits partly behind the avatar before it, so the initials are centred
 *  in the part that stays visible (6px overlap + 2px ring = 8px hidden on the left). */
export function Avatar({
  id,
  className = "",
  tucked = false,
  style,
}: {
  id: string;
  className?: string;
  tucked?: boolean;
  style?: CSSProperties;
}) {
  const p = people[id];
  if (!p) return null;
  return (
    <span
      title={p.name}
      aria-label={p.name}
      role="img"
      className={`relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold leading-none whitespace-nowrap ring-2 ring-white ${tucked ? "pl-2" : ""} ${className}`}
      style={{ backgroundColor: p.bg, color: p.fg, ...style }}
    >
      {p.id}
    </span>
  );
}

/** Overlapping avatars: 6px overlap, first (owner) on top, the rest tucked behind. */
export function AvatarStack({ ids }: { ids: string[] }) {
  return (
    <span className="inline-flex items-center">
      {ids.map((id, i) => (
        <Avatar
          key={id}
          id={id}
          tucked={i > 0}
          className={i > 0 ? "-ml-1.5" : ""}
          style={{ zIndex: ids.length - i }}
        />
      ))}
    </span>
  );
}
