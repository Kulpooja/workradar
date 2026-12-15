import { people } from "@/data/mock-data";

/** 28px circle, 2px white ring, initials. Colours come from mock data. */
export function Avatar({ id, className = "", covered = false }: { id: string; className?: string; covered?: boolean }) {
  const p = people[id];
  if (!p) return null;
  return (
    <span
      title={p.name}
      aria-label={p.name}
      role="img"
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold leading-none whitespace-nowrap ring-2 ring-white ${covered ? "pr-2.5" : ""} ${className}`}
      style={{ backgroundColor: p.bg, color: p.fg }}
    >
      {p.id}
    </span>
  );
}

/** Overlapping avatars (8px overlap). Covered avatars shift their initials left so they stay fully visible. */
export function AvatarStack({ ids }: { ids: string[] }) {
  return (
    <span className="inline-flex items-center">
      {ids.map((id, i) => (
        <Avatar key={id} id={id} covered={i < ids.length - 1} className={i > 0 ? "-ml-2" : ""} />
      ))}
    </span>
  );
}
