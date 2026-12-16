"use client";
import { useState } from "react";
import { AIBox } from "./AIBox";
import { Button } from "./Button";
import { Drawer } from "./Drawer";
import { PeoplePicker } from "./PeoplePicker";
import { cachedAssign } from "@/lib/ai-cache";
import { assignCopy as t, assignSuggestions, people, type FeedItem } from "@/data/mock-data";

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
  const single = targets.length === 1 ? targets[0] : undefined;
  // The drawer opens with the task's people already picked (Owner first), so saving never drops anyone by accident.
  const current = single && !create ? single.assignees : [];
  const [picks, setPicks] = useState<string[]>(current);
  const [title, setTitle] = useState("");
  const suggestion = single ? cachedAssign(single.id) ?? assignSuggestions[single.id] : undefined;

  const nm = (ids: string[]) => ids.map((id) => people[id].name);
  const changed = picks.length !== current.length || picks.some((id, i) => id !== current[i]);
  const summary: string[] = [];
  if (picks.length && (changed || create)) {
    const [owner, ...rest] = picks;
    const line = [
      !current.length || create ? t.summary.owner(people[owner].name)
        : owner === current[0] ? t.summary.ownerStays(people[owner].name)
        : t.summary.ownerChanged(people[current[0]].name, people[owner].name),
    ];
    const stays = rest.filter((id) => current.includes(id));
    const added = rest.filter((id) => !current.includes(id));
    if (stays.length) line.push(t.summary.stays(nm(stays)));
    if (added.length) line.push(t.summary.added(nm(added)));
    summary.push(line.join(" · "));
  }
  const removed = current.filter((id) => !picks.includes(id));
  if (removed.length && picks.length) summary.push(t.summary.removed(nm(removed)));

  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={targets.length > 1 ? t.titleMany(targets.length) : t.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t.cancel}</Button>
          <Button
            disabled={picks.length === 0 || (create && !title.trim()) || (current.length > 0 && !changed)}
            title={picks.length === 0 ? t.pickTip : current.length > 0 && !changed ? t.unchangedTip : undefined}
            onClick={() => onConfirm(picks, title.trim())}
          >
            {current.length > 0 ? t.save : t.assign}
          </Button>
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

      <PeoplePicker
        picks={picks}
        onToggle={toggle}
        openCount={openCount}
        addFor={(id) => (create ? 1 : targets.filter((i) => !i.assignees.includes(id)).length)}
        current={current}
        aiPick={suggestion?.who}
      />
      {summary.length > 0 && (
        <div className="mt-3 rounded-control bg-tile px-3 py-2 text-[13px]" aria-live="polite">
          {summary.map((line) => <p key={line}>{line}</p>)}
        </div>
      )}
    </Drawer>
  );
}
