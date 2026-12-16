"use client";
import { useState } from "react";
import { AIBox } from "./AIBox";
import { Button } from "./Button";
import { Drawer } from "./Drawer";
import { PeoplePicker } from "./PeoplePicker";
import { cachedAssign } from "@/lib/ai-cache";
import { assignCopy as t, assignSuggestions, type FeedItem } from "@/data/mock-data";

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
  const [picks, setPicks] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const single = targets.length === 1 ? targets[0] : undefined;
  const suggestion = single ? cachedAssign(single.id) ?? assignSuggestions[single.id] : undefined;

  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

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

      <PeoplePicker
        picks={picks}
        onToggle={toggle}
        openCount={openCount}
        addFor={(id) => (create ? 1 : targets.filter((i) => !i.assignees.includes(id)).length)}
        aiPick={suggestion?.who}
      />
    </Drawer>
  );
}
