"use client";
import { useState } from "react";
import { MagnifyingGlass, Star } from "@phosphor-icons/react";
import { AIBox } from "./AIBox";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Chip } from "./Chip";
import { Drawer } from "./Drawer";
import { cachedAssign } from "@/lib/ai-cache";
import { assignCopy as t, assignSuggestions, me, people, type FeedItem } from "@/data/mock-data";

const team = Object.values(people).filter((p) => p.id !== me.id);

/** Right drawer to pick who gets the task(s). Nothing is pre-selected: the manager picks; the first pick is the Owner. */
export function AssignDrawer({
  open,
  create,
  targets,
  openCount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  /** Create mode: a new task, so there is a title field and no existing target. */
  create?: boolean;
  targets: FeedItem[];
  openCount: (personId: string) => number;
  onClose: () => void;
  onConfirm: (picks: string[], title: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const single = targets.length === 1 ? targets[0] : undefined;
  const suggestion = single ? cachedAssign(single.id) ?? assignSuggestions[single.id] : undefined;

  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const q = query.trim().toLowerCase();
  const list = team
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q))
    .sort((a, b) => Number(b.id === suggestion?.who) - Number(a.id === suggestion?.who));

  const workload = (id: string) => {
    const n = openCount(id);
    const add = create ? 1 : targets.filter((i) => !i.assignees.includes(id)).length;
    if (add === 0) return { text: t.workload.already(n), color: t.workload.colors.free };
    const after = n + add;
    if (after >= t.workload.overFrom) return { text: t.workload.over(n, after), color: t.workload.colors.over };
    if (after >= t.workload.busyFrom) return { text: t.workload.busy(n, after), color: t.workload.colors.busy };
    return { text: t.workload.free(n, after), color: t.workload.colors.free };
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={targets.length > 1 ? t.titleMany(targets.length) : t.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t.cancel}</Button>
          <Button disabled={picks.length === 0 || (create && !title.trim())} title={picks.length === 0 ? t.pickTip : undefined} onClick={() => onConfirm(picks, title.trim())}>{t.assign}</Button>
        </>
      }
    >
      {create && (
        <div className="mb-4">
          <label htmlFor="assign-new-title" className="block text-[13px] font-medium">{t.titleLabel}</label>
          <input
            id="assign-new-title"
            data-autofocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            className="mt-1 h-10 w-full rounded-control border border-line-strong bg-white px-3 text-[14px] outline-none placeholder:text-text-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          />
        </div>
      )}
      {single && <p className="mb-3 truncate text-[14px] font-medium">{single.title}</p>}

      {suggestion && (
        <AIBox label={t.aiLabel} className="mb-4">
          <p>{suggestion.reason}</p>
          <p className="mt-1 text-[12px] text-text-2">{t.sourceLabel(suggestion.source)}</p>
        </AIBox>
      )}

      <label className="flex h-10 items-center gap-2 rounded-control border border-line-strong bg-white px-3 text-text-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-flame">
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
      <p className="mb-2 mt-3 text-[13px] text-text-2">{t.hint}</p>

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
                <Checkbox checked={on} onChange={() => toggle(p.id)} label={t.pickLabel(p.name)} />
                <Avatar id={p.id} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium">
                    {p.name}
                    {p.id === suggestion?.who && <Chip>{t.aiPick}</Chip>}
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
    </Drawer>
  );
}
