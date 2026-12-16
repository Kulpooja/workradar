"use client";
import { useRef, useState } from "react";
import { Paperclip } from "@phosphor-icons/react";
import { Button } from "./Button";
import { Drawer } from "./Drawer";
import { Modal } from "./Modal";
import { PeoplePicker } from "./PeoplePicker";
import { AIBox } from "./AIBox";
import { useToast } from "./Toast";
import { cachedAssign } from "@/lib/ai-cache";
import { NOW_ISO, assignCopy, createTaskCopy as t } from "@/data/mock-data";

export type CreateIn = (typeof t.createIn)[number];
export type NewTaskValues = { title: string; description: string; createIn: CreateIn; picks: string[]; due: string; urgent: boolean };

const input =
  "w-full rounded-control border border-line-strong bg-white px-3 text-[14px] outline-none placeholder:text-text-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";

/** A row of mutually exclusive choices (real radio inputs, so arrow keys work). */
function Segmented<T extends string>({ name, label, options, value, onChange }: { name: string; label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-control border border-line-strong bg-white p-0.5">
      {options.map((o) => (
        <label
          key={o}
          className={`flex h-9 flex-1 cursor-pointer items-center justify-center rounded-[6px] text-[14px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-flame ${
            value === o ? "bg-flame-wash text-[#8F2A00] shadow-[inset_0_0_0_1px_#D23E00]" : "text-text-3 hover:bg-flame-wash hover:text-[#8F2A00]"
          }`}
        >
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
          {o}
        </label>
      ))}
    </div>
  );
}

/** Right drawer to create a task. Mount it with a new `key` each time it opens so the form starts empty. */
export function CreateTaskDrawer({
  open,
  openCount,
  onClose,
  onCreate,
}: {
  open: boolean;
  openCount: (personId: string) => number;
  onClose: () => void;
  onCreate: (v: NewTaskValues) => void;
}) {
  const toast = useToast();
  const titleRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createIn, setCreateIn] = useState<CreateIn>("WorkRadar");
  const [picks, setPicks] = useState<string[]>([]);
  const [due, setDue] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState(false);
  const [asking, setAsking] = useState(false);
  const suggestion = cachedAssign("new");

  const dirty = title.trim() !== "" || description.trim() !== "";
  // Esc, the backdrop, the X and Cancel all come here. While the "Discard?" question is open they do nothing.
  const requestClose = () => {
    if (asking) return;
    if (dirty) setAsking(true);
    else onClose();
  };
  const submit = () => {
    if (!title.trim()) { setError(true); titleRef.current?.focus(); return; }
    onCreate({ title: title.trim(), description: description.trim(), createIn, picks, due, urgent });
  };
  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <Drawer
        open={open}
        onClose={requestClose}
        title={t.title}
        footer={
          <>
            <Button variant="secondary" onClick={requestClose}>{t.cancel}</Button>
            <Button onClick={submit}>{t.create}</Button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="ct-title" className="block text-[13px] font-medium">{t.titleLabel} <span aria-hidden className="text-flame">*</span></label>
            <input
              id="ct-title"
              ref={titleRef}
              data-autofocus
              value={title}
              onChange={(e) => { setTitle(e.target.value); if (error) setError(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
              placeholder={t.titlePlaceholder}
              aria-required="true"
              aria-invalid={error}
              aria-describedby={error ? "ct-title-error" : undefined}
              className={`mt-1 h-10 ${input} ${error ? "!border-[#A1170F]" : ""}`}
            />
            {error && <p id="ct-title-error" role="alert" className="mt-1 text-[13px] font-medium text-[#A1170F]">{t.titleError}</p>}
          </div>

          <div>
            <label htmlFor="ct-desc" className="block text-[13px] font-medium">{t.descLabel} <span className="font-normal text-text-2">· {t.descOptional}</span></label>
            <textarea id="ct-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.descPlaceholder} className={`mt-1 resize-none py-2 leading-5 ${input}`} />
          </div>

          <div>
            <p className="mb-1 text-[13px] font-medium">{t.createInLabel}</p>
            <Segmented name="ct-create-in" label={t.createInLabel} options={t.createIn} value={createIn} onChange={setCreateIn} />
            {createIn !== "WorkRadar" && <p className="mt-2 text-[12px] text-text-2">{t.createInNote}</p>}
          </div>

          <div>
            <p className="mb-2 text-[13px] font-medium">{t.assignLabel}</p>
            {suggestion && (
              <AIBox label={assignCopy.aiLabel} className="mb-3">
                <p>{suggestion.reason}</p>
                <p className="mt-1 text-[12px] text-text-2">{assignCopy.sourceLabel(suggestion.source)}</p>
              </AIBox>
            )}
            <PeoplePicker picks={picks} onToggle={toggle} openCount={openCount} addFor={() => 1} aiPick={suggestion?.who} hint={t.assignHint} />
          </div>

          <div>
            <label htmlFor="ct-due" className="block text-[13px] font-medium">{t.dueLabel}</label>
            <div className="mt-1 flex items-center gap-3">
              <input id="ct-due" type="date" min={NOW_ISO} value={due} onChange={(e) => setDue(e.target.value)} className={`h-10 w-[180px] ${input}`} />
              {due ? (
                <button type="button" onClick={() => setDue("")} className="cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">{t.clearDue}</button>
              ) : (
                <span className="text-[13px] text-text-2">{t.noDue}</span>
              )}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[13px] font-medium">{t.priorityLabel}</p>
            <Segmented name="ct-priority" label={t.priorityLabel} options={t.priorities} value={urgent ? "Urgent" : "Normal"} onChange={(v) => setUrgent(v === "Urgent")} />
          </div>

          <Button variant="secondary" className="gap-2" onClick={() => toast(t.attachToast)}>
            <Paperclip size={18} />
            {t.attach}
          </Button>
        </div>
      </Drawer>

      <Modal open={asking} onClose={() => setAsking(false)} title={t.discardTitle} titleId="discard-task-title">
        <p className="mt-1 text-[14px] text-text-2">{t.discardBody}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setAsking(false)}>{t.keepEditing}</Button>
          <Button onClick={() => { setAsking(false); onClose(); }}>{t.discard}</Button>
        </div>
      </Modal>
    </>
  );
}
