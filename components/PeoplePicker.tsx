"use client";
import { useState } from "react";
import { MagnifyingGlass, Star } from "@phosphor-icons/react";
import { Avatar } from "./Avatar";
import { Checkbox } from "./Checkbox";
import { Chip } from "./Chip";
import { assignCopy as t, me, people } from "@/data/mock-data";

const team = Object.values(people).filter((p) => p.id !== me.id);

/** Search box + people list with workload lines, the AI pick and the Owner ★. Shared by the Assign and Create Task drawers.
 *  `addFor` says how many open tasks this action adds to a person (0 = they are already on it). */
export function PeoplePicker({
  picks,
  onToggle,
  openCount,
  addFor,
  current = [],
  aiPick,
  hint = t.hint,
}: {
  picks: string[];
  onToggle: (id: string) => void;
  openCount: (personId: string) => number;
  /** How many open tasks this action adds to a person. */
  addFor: (personId: string) => number;
  /** People already on the task. They stay in the list (even you) and show their selection instead of a label. */
  current?: string[];
  aiPick?: string;
  hint?: string;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = [...team, ...current.filter((id) => id === me.id).map((id) => people[id])]
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q))
    // People already on the task first (Owner first), then the AI pick. The order does not change while you tick boxes.
    .sort((a, b) => {
      const rank = (id: string) => (current.includes(id) ? current.indexOf(id) : id === aiPick ? current.length : current.length + 1);
      return rank(a.id) - rank(b.id);
    });

  const workload = (id: string) => {
    const n = openCount(id);
    const add = addFor(id);
    if (current.includes(id)) {
      // Already on the task: unchanged while picked, lighter if they would be taken off.
      return { text: picks.includes(id) ? t.summary.plain(n) : t.summary.freesUp(n), color: t.workload.colors.free };
    }
    if (add === 0) return { text: t.summary.plain(n), color: t.workload.colors.free };
    const after = n + add;
    if (after >= t.workload.overFrom) return { text: t.workload.over(n, after), color: t.workload.colors.over };
    if (after >= t.workload.busyFrom) return { text: t.workload.busy(n, after), color: t.workload.colors.busy };
    return { text: t.workload.free(n, after), color: t.workload.colors.free };
  };

  return (
    <>
      <label className="flex h-10 items-center gap-2 rounded-control border border-line-strong bg-white px-3 text-text-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-flame">
        <MagnifyingGlass size={18} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t.searchLabel}
          placeholder={t.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-[14px] text-espresso outline-none placeholder:text-text-2"
        />
      </label>
      <p className="mb-2 mt-3 text-[13px] text-text-2">{hint}</p>

      <ul className="space-y-1">
        {list.map((p) => {
          const on = picks.includes(p.id);
          const w = workload(p.id);
          return (
            <li key={p.id}>
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-control border px-3 py-2.5 transition-colors hover:bg-flame-wash ${
                  on ? "border-flame bg-flame-wash" : "border-transparent"
                }`}
              >
                <Checkbox checked={on} onChange={() => onToggle(p.id)} label={t.pickLabel(p.name)} />
                <Avatar id={p.id} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium">
                    {p.name}
                    {p.id === aiPick && <Chip>{t.aiPick}</Chip>}
                    {on && picks[0] === p.id && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#8A5A00]">
                        <Star size={14} weight="fill" className="text-[#C98A00]" aria-hidden />
                        {t.owner}
                      </span>
                    )}
                  </span>
                  <span className="block text-[12px] text-text-2">{p.role}</span>
                  <span className="block text-[12px] font-medium" style={{ color: w.color }}>{w.text}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="py-6 text-center text-[14px] text-text-2">{t.none}</p>}
    </>
  );
}
