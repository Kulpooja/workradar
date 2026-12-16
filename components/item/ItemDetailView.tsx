"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import {
  ArrowSquareOut, CaretDown, Check, CheckCircle, EnvelopeSimple, GithubLogo, PencilSimple, PushPin, SlackLogo, Star,
} from "@phosphor-icons/react";
import { AIBox } from "@/components/AIBox";
import { Avatar } from "@/components/Avatar";
import { Button, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { Checkbox } from "@/components/Checkbox";
import { Chip } from "@/components/Chip";
import { JiraMark, RadarMark, Sparkle } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { SnoozeButton } from "@/components/SnoozeMenu";
import { useToast } from "@/components/Toast";
import { useWork, type WorkItem } from "@/lib/work-store";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { blockerRows, cachedBlocker, cachedCheck, cachedItemSummary, cachedNudge } from "@/lib/ai-cache";
import { demoNow } from "@/lib/demo-clock";
import { NOW_DATE, bookCopy, bookingData, createTaskCopy, itemHref, doneBanner, feedPage, itemDetails, subtaskCopy, summaryStrip, itemPage as copy, people, type FeedItem, type Source } from "@/data/mock-data";

const SOURCE_ICON: Record<Source | "WorkRadar", React.ComponentType<{ size?: number }>> = {
  WorkRadar: RadarMark,
  GitHub: GithubLogo, Slack: SlackLogo, Email: EnvelopeSimple, Jira: JiraMark,
};
const BLUE_LABEL = "#4F6A88";
const RED = "#D9362B";
const GREEN = "#2E9E5B";

const metaValue = (item: FeedItem, label: string) => item.meta.find((m) => m.label === label)?.value;

export function ItemDetailView({ item: baseItem }: { item: FeedItem }) {
  const work = useWork();
  const item: WorkItem = work.item(baseItem.id) ?? { ...baseItem, status: "open", baseChip: baseItem.chip, blocked: baseItem.chip.toLowerCase().startsWith("blocked") };
  const detail = itemDetails[item.id];
  const toast = useToast();
  const SourceIcon = SOURCE_ICON[item.src];

  const task = work.task(item.id); // set for tasks made with Create Task
  const chips = item.status === "open" ? detail?.chips ?? [item.chip] : [item.chip];
  const headerLine = task
    ? [item.src, createTaskCopy.opened(people.AS.name)].join(" · ")
    : [item.src, item.ref, detail?.opened].filter(Boolean).join(" · ");
  const taskSteps = createTaskCopy.progress.map((p, i) => ({ ...p, date: i === 0 ? NOW_DATE.slice(0, 6) : undefined }));
  const timeline = task
    ? [
        ...(task.assignees[0] !== people.AS.id || task.assignees.length > 1
          ? [{ when: `Today, ${task.createdAt}`, who: "AS", what: copy.assignedLine(task.assignees.map((id) => people[id].name)) }]
          : []),
        { when: `Today, ${task.createdAt}`, who: "AS", what: createTaskCopy.activity },
      ]
    : detail?.timeline;
  // Assignments made in WorkRadar show up in Activity straight away (Undo removes them again).
  const liveActivity = work.actionLog.filter((e) => e.item === item.id && e.what).map((e) => ({ when: `Today, ${e.time}`, who: "AS", what: e.what! }));
  const activity = liveActivity.length || timeline ? [...liveActivity, ...(timeline ?? [])] : undefined;
  const openSource = () => toast(feedPage.itemToast.openIn(item.src, item.ref));

  return (
    <ScrollArea>
      <Breadcrumb item={item} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* 1. Header */}
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={item.src}>
                  <SourceIcon size={22} />
                </span>
                {chips.map((c) => <Chip key={c}>{c}</Chip>)}
                {work.bookings[item.id] && <Chip>{bookCopy.chip(work.bookings[item.id]!)}</Chip>}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => work.openAssign([item.id])}>{copy.assign}</Button>
                <SnoozeButton disabled={item.status === "done"} onPick={(o) => work.snooze([item.id], o)}>{copy.snooze}</SnoozeButton>
              </div>
            </div>
            <h2 className="mt-3 text-[24px] font-semibold leading-8">{item.title}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[14px] text-text-2">
              <span>{headerLine}</span>
              {!task && <button type="button" onClick={openSource} className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-medium text-flame hover:text-flame-hover hover:underline">
                {copy.openIn(item.src)}
                <ArrowSquareOut size={16} />
              </button>}
            </p>
          </Card>

          {item.status === "done" && <DoneBanner item={item} />}

          {/* 2. AI box (a new task has no activity yet, so it only gets a small note) */}
          {task ? (
            <p className="flex items-center gap-2 px-1 text-[13px] text-text-2">
              <Sparkle size={16} className="shrink-0 text-ai-icon" />
              {createTaskCopy.noInsights}
            </p>
          ) : (
            <AiSection item={item} />
          )}

          {/* 3. Progress */}
          {(detail || task) && (() => {
            const steps = detail?.progress ?? taskSteps;
            return <ProgressCard steps={item.status === "done" ? finishSteps(steps) : steps} />;
          })()}

          {task?.description && (
            <Card className="p-5">
              <h3 className="text-[16px] font-semibold">{createTaskCopy.descriptionTitle}</h3>
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-5">{task.description}</p>
            </Card>
          )}

          {/* 4. Pinned note */}
          {detail && <PinnedNote note={detail.pinnedNote} />}

          {/* 5. Subtasks + Blocks */}
          {task && <Subtasks id={item.id} />}
          {detail && (
            <div className="grid gap-4 md:grid-cols-2">
              <Subtasks id={item.id} />
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold">{copy.blocksTitle}</h3>
                  <span className="text-[13px] text-text-2">{copy.blocksCount(detail.blocks.length)}</span>
                </div>
                <ul className="mt-3 space-y-1">
                  {detail.blocks.map((b) => (
                    <li key={b.title}>
                      <Link href={b.href} className="-mx-2 flex items-center justify-between gap-2 rounded-control px-2 py-1.5 text-[14px] font-medium text-flame hover:bg-flame-wash hover:text-flame-hover">
                        {b.title}
                        <ArrowSquareOut size={16} className="shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          )}

          {/* 6. Activity */}
          {activity && (
            <Card className="p-5">
              <h3 className="text-[16px] font-semibold">{copy.timelineTitle}</h3>
              <ol className="mt-4">
                {activity.map((t, i) => (
                  <li key={t.when + t.what} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < activity.length - 1 && <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-px bg-line" />}
                    <Avatar id={t.who} />
                    <div className="min-w-0">
                      <p className="text-[14px] leading-5"><b className="font-semibold">{people[t.who].name}</b> {t.what}</p>
                      <p className="text-[12px] text-text-2">{t.when}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>

        <DetailsCard item={item} />
      </div>
    </ScrollArea>
  );
}

/* ---------- Done state ---------- */
/** Every step done; the last step gets today's date. */
function finishSteps(steps: NonNullable<(typeof itemDetails)[string]>["progress"]) {
  return steps.map((s, i) => ({ ...s, state: "done" as const, date: i === steps.length - 1 ? NOW_DATE : s.date }));
}

function DoneBanner({ item }: { item: WorkItem }) {
  const work = useWork();
  const router = useRouter();
  const from = useSearchParams().get("from") ?? undefined; // keep the sidebar section when moving to the next item
  const start = work.items.findIndex((i) => i.id === item.id);
  const ordered = [...work.items.slice(start + 1), ...work.items.slice(0, start)];
  const next = ordered.find((i) => i.status === "open");

  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-card border border-[#BFE8CF] bg-[#EEF9F2] px-4 py-3">
      <CheckCircle size={22} weight="fill" className="shrink-0 text-[#17663A]" aria-hidden />
      <p className="min-w-0 flex-1 text-[14px] font-medium text-espresso">{next ? doneBanner.text(item.doneAt ?? demoNow().stamp) : doneBanner.caughtUp}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => work.reopen([item.id], true)}
          className="cursor-pointer rounded-sm px-2 text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
        >
          {doneBanner.undo}
        </button>
        {next ? (
          <>
            <Button variant="secondary" size="sm" onClick={() => router.push("/feed")}>{doneBanner.backToTodo}</Button>
            <Button size="sm" onClick={() => router.push(itemHref(next.id, from))}>{doneBanner.next}</Button>
          </>
        ) : (
          <Button size="sm" onClick={() => router.push("/")}>{doneBanner.backToDashboard}</Button>
        )}
      </div>
    </div>
  );
}

/* ---------- AI box ---------- */
function AiSection({ item }: { item: WorkItem }) {
  const detail = itemDetails[item.id];
  const toast = useToast();
  const work = useWork();
  const subs = work.subtasks(item.id);
  const allSubtasksDone = item.status === "open" && subs.length > 0 && subs.every((t) => t.done);
  const [open, setOpen] = useState(false);
  const [nudgeOpen, setNudgeOpen] = useState(false);
  const nudged = work.nudged.has(item.id);
  const [draft, setDraft] = useState(cachedNudge(item.id)?.text ?? copy.nudgeDraft);
  // Cached AI answers first; the mock data is the backup if an item has none.
  const cb = cachedBlocker(item.id);
  const blocker = cb ? { headline: cb.headline, short: cb.short, rows: blockerRows(cb) } : detail?.blocker;
  const check = cachedCheck(item.id);
  const stuck = !blocker && item.chip.toLowerCase().startsWith("blocked") ? item.why.stuck : undefined;

  const send = () => {
    setNudgeOpen(false);
    work.setNudged(item.id, true);
    toast(copy.nudgeToast, () => work.setNudged(item.id, false));
  };

  return (
    <>
      <AIBox>
        <p>{cachedItemSummary(item.id) ?? detail?.aiSummary ?? item.why.reason}</p>
        {check && item.status !== "done" && (
          <p className="mt-2 flex gap-2 text-[14px] leading-5 text-[#6B4E00]">
            <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#6B4E00]" />
            <span><b className="font-semibold">{summaryStrip.checkThis}:</b> {check.text} <span className="text-text-2">({check.sources.join(" · ")})</span></span>
          </p>
        )}

        {(blocker || stuck) && (
          <div className="mt-3">
            <p className="text-[12px] font-semibold tracking-[.04em]">{copy.blockerLabel}</p>
            {blocker ? (
              <>
                <p className="mt-1"><b className="font-semibold">{blocker.headline}</b>: {blocker.short}</p>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls="blocker-breakdown"
                  onClick={() => setOpen((o) => !o)}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
                >
                  {open ? copy.hideBreakdown : copy.showBreakdown}
                  <CaretDown size={14} weight="bold" className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <dl id="blocker-breakdown" className="mt-2 space-y-2">
                    {blocker.rows.map((r) => (
                      <div key={r.label} className="grid grid-cols-[96px_1fr] gap-3">
                        <dt className="text-[13px] font-medium" style={{ color: BLUE_LABEL }}>{r.label}</dt>
                        <dd className="text-[14px] leading-5">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            ) : (
              <p className="mt-1">{stuck}</p>
            )}
          </div>
        )}

        {allSubtasksDone && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ai-line pt-3">
            <p>{subtaskCopy.allDone}</p>
            <Button size="sm" onClick={() => work.requestDone([item.id])}>{subtaskCopy.markDone}</Button>
          </div>
        )}

        {(detail || (item.blocked && bookingData[item.id])) && item.status !== "done" && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ai-line pt-3">
            <p>{detail?.freeSlot ?? bookingData[item.id].note}</p>
            <div className="flex items-center gap-3">
              {detail && (
                <button
                  type="button"
                  disabled={nudged}
                  onClick={() => setNudgeOpen(true)}
                  className="cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline disabled:cursor-default disabled:text-text-2 disabled:no-underline"
                >
                  {nudged ? copy.nudged : copy.nudge}
                </button>
              )}
              <Button variant="secondary" size="sm" onClick={() => work.openBook(item.id)}>{work.bookings[item.id] ? bookCopy.viewBooking : copy.bookSlot}</Button>
            </div>
          </div>
        )}
      </AIBox>

      <Modal open={nudgeOpen} onClose={() => setNudgeOpen(false)} title={copy.nudgeTitle} titleId="nudge-title">
        <p className="mt-1 text-[13px] text-text-2">{copy.nudgeHint}</p>
        <label htmlFor="nudge-draft" className="mt-4 block text-[13px] font-medium">{copy.nudgeDraftLabel}</label>
        <textarea
          id="nudge-draft"
          data-autofocus
          rows={6}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-1 w-full resize-none rounded-control border border-line-strong bg-white p-3 text-[14px] leading-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
        />
        <p className="mt-1 text-[12px] text-text-2">{copy.nudgeVia}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setNudgeOpen(false)}>{copy.cancel}</Button>
          <Button onClick={send} disabled={!draft.trim()}>{copy.send}</Button>
        </div>
      </Modal>
    </>
  );
}

/* ---------- Progress stepper ---------- */
function ProgressCard({ steps }: { steps: NonNullable<(typeof itemDetails)[string]>["progress"] }) {
  return (
    <Card className="p-5">
      <h3 className="text-[16px] font-semibold">{copy.progressTitle}</h3>
      <ol className="mt-4 grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={s.label} className="relative flex flex-col items-center text-center" aria-current={s.state === "current" ? "step" : undefined}>
              {!last && (
                <span aria-hidden className="absolute left-1/2 top-[11px] h-0.5 w-full" style={{ backgroundColor: s.state === "done" ? GREEN : "#E8DFD2" }} />
              )}
              <span
                aria-hidden
                className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full"
                style={
                  s.state === "done" ? { backgroundColor: GREEN, color: "#fff" }
                  : s.state === "current" ? { backgroundColor: "#fff", border: `2px solid ${RED}` }
                  : { backgroundColor: "#fff", border: "2px solid #DCD2C3" }
                }
              >
                {s.state === "done" && <Check size={14} weight="bold" />}
                {s.state === "current" && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RED }} />}
              </span>
              <span className="mt-2 text-[14px] font-medium">{s.label}</span>
              <span className="text-[12px]" style={{ color: s.state === "current" ? RED : "#6E645B" }}>
                {s.date ?? copy.todo}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/* ---------- Pinned note ---------- */
function PinnedNote({ note }: { note: NonNullable<(typeof itemDetails)[string]>["pinnedNote"] }) {
  const toast = useToast();
  return (
    <div className="relative rounded-card border border-[#F5E2A3] bg-[#FFFBEF] p-5">
      <IconButton label={copy.editNote} className="absolute right-4 top-4" onClick={() => toast(copy.editToast)}>
        <PencilSimple size={16} />
      </IconButton>
      <h3 className="flex items-center gap-2 text-[16px] font-semibold"><PushPin size={18} className="text-text-3" />{copy.noteTitle}</h3>
      <p className="mt-2 pr-10 text-[14px] leading-5">{note.text}</p>
      <p className="mt-2 flex items-center gap-2 text-[12px] text-text-2">
        <Avatar id={note.by} className="!h-6 !w-6 !text-[10px]" />
        {copy.noteBy(people[note.by].name, note.when)}
      </p>
    </div>
  );
}

/* ---------- Subtasks ---------- */
function Subtasks({ id }: { id: string }) {
  const work = useWork();
  const list = work.subtasks(id);
  const count = list.filter((s) => s.done).length;
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const flash = work.highlight === id;

  useEffect(() => {
    if (flash) card.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [flash]);

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    work.addSubtask(id, t);
    setText("");
  };

  return (
    <Card className={`p-5 transition-shadow duration-500 ${flash ? "!border-flame shadow-[0_0_0_3px_rgba(210,62,0,.25)]" : ""}`}>
      <div ref={card} className="scroll-mt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold">{copy.subtasksTitle}</h3>
          <span className="text-[13px] text-text-2" aria-live="polite">{count}/{list.length}</span>
        </div>
        <ul className="mt-3 space-y-1">
          {list.map((s, i) => (
            <li key={s.title + i} className="py-1.5">
              <div className="flex items-center gap-3">
                <Checkbox checked={s.done} onChange={() => work.toggleSubtask(id, i)} label={copy.subtaskLabel(s.title)} />
                <span className={`text-[14px] ${s.done ? "text-text-2 line-through" : ""}`}>{s.title}</span>
              </div>
              {s.added && <p className="ml-[30px] text-[12px] text-text-2">{subtaskCopy.addedNote}</p>}
            </li>
          ))}
        </ul>
        {adding ? (
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); submit(); }
              if (e.key === "Escape") { e.stopPropagation(); setAdding(false); setText(""); }
            }}
            onBlur={() => { if (!text.trim()) setAdding(false); }}
            aria-label={subtaskCopy.inputLabel}
            placeholder={subtaskCopy.inputPlaceholder}
            className="mt-2 h-9 w-full rounded-control border border-line-strong bg-white px-3 text-[14px] outline-none placeholder:text-text-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="mt-2 cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
          >
            {subtaskCopy.add}
          </button>
        )}
      </div>
    </Card>
  );
}

/* ---------- Details column ---------- */
function DetailsCard({ item }: { item: WorkItem }) {
  const detail = itemDetails[item.id];
  const task = useWork().task(item.id);
  const toast = useToast();
  const f = copy.fields;
  const rows: { label: string; value: ReactNode }[] = [];

  const person = (id: string, role?: string, star?: boolean) => (
    <span className="flex items-center gap-2">
      <Avatar id={id} />
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[14px] font-medium">
          {people[id].name}
          {star && <Star size={14} weight="fill" aria-label={copy.ownerTip} className="text-[#C98A00]" />}
        </span>
        <span className="block text-[12px] text-text-2">{role ?? people[id].role}</span>
      </span>
    </span>
  );

  if (detail) {
    const d = detail.details;
    rows.push({ label: f.owner, value: person(item.owner, item.owner === d.owner.id ? d.owner.role : undefined, d.owner.star) });
    const collaborators = item.assignees.filter((id) => id !== item.owner);
    if (collaborators.length) rows.push({ label: f.collaborators, value: <span className="flex flex-col gap-2">{collaborators.map((id) => <span key={id}>{person(id)}</span>)}</span> });
    rows.push({ label: f.waitingOn, value: person(d.waitingOn.id) });
    rows.push({ label: f.due, value: <span className="text-[14px]">{d.due}</span> });
    if (item.status === "open") rows.push({ label: f.priority, value: <Chip>{d.priorityChip}</Chip> });
    rows.push({ label: f.source, value: <span className="text-[14px]">{d.source}</span> });
  } else {
    rows.push({ label: f.owner, value: person(item.owner, undefined, !!task) });
    const others = item.assignees.filter((a) => a !== item.owner);
    if (others.length) rows.push({ label: f.collaborators, value: <span className="flex flex-col gap-2">{others.map((id) => <span key={id}>{person(id)}</span>)}</span> });
    const waiting = metaValue(item, "Waiting On");
    if (waiting) rows.push({ label: f.waitingOn, value: <span className="text-[14px]">{waiting}</span> });
    const due = metaValue(item, "Due");
    if (due) rows.push({ label: f.due, value: <span className="text-[14px]">{due}</span> });
    if (item.baseChip.startsWith("P1") && item.status === "open") rows.push({ label: f.priority, value: <Chip>{item.chip}</Chip> });
    const source = task ? (task.createIn === "WorkRadar" ? "WorkRadar" : createTaskCopy.draftFor(task.createIn)) : item.src === "Email" ? item.src : `${item.src} ${item.ref}`;
    rows.push({ label: f.source, value: <span className="text-[14px]">{source}</span> });
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[16px] font-semibold">{copy.detailsTitle}</h3>
        <IconButton label={copy.editDetails} onClick={() => toast(copy.editToast)}>
          <PencilSimple size={16} />
        </IconButton>
      </div>
      <dl className="mt-3 divide-y divide-line">
        {rows.map((r) => (
          <div key={r.label} className="py-3 first:pt-1 last:pb-0">
            <dt className="mb-1 text-[12px] text-text-2">{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
