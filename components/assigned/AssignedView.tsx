"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellSimple, DotsThree } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Button, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { SOURCE_ICON } from "@/components/FeedCard";
import { RadarMark } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { SnoozeOptions } from "@/components/SnoozeMenu";
import { Tabs } from "@/components/Tabs";
import { useToast } from "@/components/Toast";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { assignedPage as t, people, type AssignedStage } from "@/data/mock-data";
import { useWork, type AssignedRowView } from "@/lib/work-store";

const GRID = "grid grid-cols-[minmax(220px,1fr)_168px_76px_76px_172px_124px_150px_88px] items-center gap-x-4";
const BAR: Record<AssignedStage, string> = { done: "#8EDDB0", blocked: "#FF9E97", "not-started": "#9CCBFF", "in-progress": "#9CCBFF", "in-review": "#9CCBFF" };
const RED = "#A1170F";

// Due dates are shown as "17 Dec". The date picker speaks ISO ("2026-12-17").
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TODAY_ISO = "2026-12-15";
const toIso = (due: string) => {
  if (due === t.today) return TODAY_ISO;
  const [d, m] = due.split(" ");
  const mi = MONTHS.indexOf(m);
  return mi < 0 ? TODAY_ISO : `2026-${String(mi + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
};
const fromIso = (iso: string) => {
  if (iso === TODAY_ISO) return t.today;
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
};

export function AssignedView() {
  const work = useWork();
  const [tab, setTab] = useState<string>("all");
  const rows = work.assignedRows;
  const shown = tab === "all" ? rows : rows.filter((r) => r.stage === tab);
  const tabs = t.tabs.map((x) => ({ ...x, count: x.key === "all" ? rows.length : rows.filter((r) => r.stage === x.key).length }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-none pr-4">
        <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
        <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        <div className="mt-3"><Tabs tabs={tabs} active={tab} onChange={setTab} label={t.tabsLabel} /></div>
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <ScrollArea>
          {shown.length ? (
            <Card role="tabpanel" className="min-w-[1000px] pt-1">
              <div role="row" className={`${GRID} h-10 border-b border-line px-4 text-[12px] font-medium text-text-2`}>
                {t.columns.map((c) => <span key={c} role="columnheader" className={c === "Actions" ? "text-right" : ""}>{c}</span>)}
              </div>
              <ul aria-label={t.tableLabel}>
                {shown.map((r) => <Row key={r.id} row={r} />)}
              </ul>
            </Card>
          ) : (
            <div role="tabpanel" className="flex flex-col items-center gap-3 pt-12 text-center">
              <h3 className="text-[16px] font-semibold">{t.emptyTitle}</h3>
              <p className="max-w-[420px] text-[14px] text-text-2">{t.empty[tab]}</p>
              {tab !== "all" && <Button variant="secondary" onClick={() => setTab("all")}>{t.backToAll}</Button>}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

function Row({ row }: { row: AssignedRowView }) {
  const work = useWork();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const owner = people[row.owner];
  const Icon = row.src === "WorkRadar" ? RadarMark : SOURCE_ICON[row.src];
  const nudged = work.nudged.has(row.id);
  const flash = work.flash.includes(row.id); // soft highlight after "View in Assigned"
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => { if (flash) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [flash]);
  const done = row.stage === "done";
  const [n, total] = row.progress;

  const nudge = () => {
    if (done) return;
    if (nudged) { toast(t.alreadyNudged); return; }
    work.setNudged(row.id, true);
    toast(t.nudgeToast(owner.name), () => work.setNudged(row.id, false));
  };

  return (
    <li ref={ref} role="row" className={`${GRID} h-14 border-b border-line px-4 text-[14px] transition-colors duration-500 last:border-b-0 ${flash ? "bg-[#FFF1EA]" : "hover:bg-[#FBF8F3]"}`}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={row.src}><Icon size={18} /></span>
        {row.href ? (
          <Link href={row.href} className="truncate rounded-sm font-medium text-espresso hover:text-flame hover:underline">{row.title}</Link>
        ) : (
          <span className="truncate font-medium">{row.title}</span>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <Avatar id={owner.id} />
        <span className="truncate">{owner.name}</span>
      </div>

      <span className="text-text-2">{row.assigned}</span>
      <span className={row.due === t.today ? "font-medium" : "text-text-2"} style={row.due === t.today && !done ? { color: RED } : undefined}>{row.due}</span>

      <div className="flex flex-col items-start gap-1">
        <Chip>{row.chip}</Chip>
        {nudged && !done && <Chip>{t.nudgedChip}</Chip>}
      </div>

      <div className="flex items-center gap-2" aria-label={`${n}/${total}`}>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-tile" aria-hidden>
          <span className="block h-full rounded-full" style={{ width: total ? `${(n / total) * 100}%` : 0, backgroundColor: BAR[row.stage] }} />
        </span>
        <span className="w-8 text-[13px] text-text-2">{n}/{total}</span>
      </div>

      <div className="min-w-0 text-[13px] text-text-2">
        <p className="truncate">{row.update}</p>
        {row.followUp && <p className="truncate text-[12px]">{t.followUpSnoozed(row.followUp)}</p>}
      </div>

      <div className="flex items-center justify-end gap-2">
        <IconButton label={done ? t.nudgeDone : `${t.nudge} ${owner.name}`} aria-disabled={done} onClick={nudge} className={done ? "opacity-50" : ""}>
          <BellSimple size={16} />
        </IconButton>
        <RowMenu row={row} onEdit={() => setEditing(true)} onDelete={() => setDeleting(true)} />
      </div>

      {editing && <EditModal row={row} onClose={() => setEditing(false)} />}
      <Modal open={deleting} onClose={() => setDeleting(false)} title={t.deleteTitle} titleId={`del-${row.id}`}>
        <p className="mt-2 text-[14px] text-text-2">{t.deleteBody(row.title)}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleting(false)}>{t.deleteCancel}</Button>
          <Button onClick={() => { setDeleting(false); work.deleteRow(row.id); }}>{t.deleteConfirm}</Button>
        </div>
      </Modal>
    </li>
  );
}

function EditModal({ row, onClose }: { row: AssignedRowView; onClose: () => void }) {
  const work = useWork();
  const [title, setTitle] = useState(row.title);
  const save = () => { onClose(); if (title.trim() && title.trim() !== row.title) work.editRow(row.id, title.trim()); };
  return (
    <Modal open onClose={onClose} title={t.editTitle} titleId={`edit-${row.id}`}>
      <label htmlFor={`title-${row.id}`} className="mt-4 block text-[13px] font-medium">{t.editLabel}</label>
      <input
        id={`title-${row.id}`}
        data-autofocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") save(); }}
        className="mt-1 h-10 w-full rounded-control border border-line-strong bg-white px-3 text-[14px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{t.deleteCancel}</Button>
        <Button onClick={save} disabled={!title.trim()}>{t.editSave}</Button>
      </div>
    </Modal>
  );
}

type View = "menu" | "due" | "snooze";

function RowMenu({ row, onEdit, onDelete }: { row: AssignedRowView; onEdit: () => void; onDelete: () => void }) {
  const work = useWork();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("menu");
  const [date, setDate] = useState(toIso(row.due));
  const ref = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); setView("menu"); };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const item = "block w-full cursor-pointer rounded-chip px-3 py-2 text-left text-[14px] text-espresso hover:bg-flame-wash hover:text-[#8F2A00]";
  const go = (fn: () => void) => () => { close(); fn(); };

  return (
    <div ref={ref} className="relative">
      <IconButton label={t.more} aria-haspopup="menu" aria-expanded={open} onClick={() => (open ? close() : (setDate(toIso(row.due)), setOpen(true)))}>
        <DotsThree size={18} weight="bold" />
      </IconButton>
      {open && (
        <div role="menu" className="absolute right-0 top-9 z-20 w-56 rounded-control border border-line bg-white p-1 shadow-[0_8px_24px_rgba(28,22,18,.12)]">
          {view === "menu" && (
            <>
              <button role="menuitem" className={item} onClick={go(() => work.openAssign([row.id]))}>{t.menu.reassign}</button>
              <button role="menuitem" className={item} onClick={() => setView("due")}>{t.menu.changeDue}</button>
              <button role="menuitem" className={item} onClick={() => setView("snooze")}>{t.menu.snoozeFollowUp}</button>
              <button role="menuitem" className={item} onClick={go(() => toast(t.commentToast(row.title)))}>{t.menu.comment}</button>
              {row.mine && (
                <>
                  <button role="menuitem" className={item} onClick={go(onEdit)}>{t.menu.edit}</button>
                  <button role="menuitem" className={item} onClick={go(onDelete)}>{t.menu.delete}</button>
                </>
              )}
            </>
          )}
          {view === "due" && (
            <div className="p-2">
              <label htmlFor={`due-${row.id}`} className="block text-[12px] font-medium text-text-2">{t.dueLabel}</label>
              <input
                id={`due-${row.id}`}
                type="date"
                min={TODAY_ISO}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-control border border-line-strong bg-white px-2 text-[14px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
              />
              <div className="mt-3 flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={close}>{t.dueCancel}</Button>
                <Button size="sm" disabled={!date || date < TODAY_ISO} onClick={go(() => { if (fromIso(date) !== row.due) work.setRowDue(row.id, fromIso(date)); })}>{t.dueSave}</Button>
              </div>
            </div>
          )}
          {view === "snooze" && <SnoozeOptions onPick={(o) => { close(); work.snoozeFollowUp(row.id, o); }} />}
        </div>
      )}
    </div>
  );
}
