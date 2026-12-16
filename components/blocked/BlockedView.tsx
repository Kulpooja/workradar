"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarBlank } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Button, ButtonLink, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { SOURCE_ICON } from "@/components/FeedCard";
import { Sparkle } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { Tabs } from "@/components/Tabs";
import { useToast } from "@/components/Toast";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { cachedNudge, nudgeLimits } from "@/lib/ai-cache";
import { itemHref, blockedInfo, blockedPage as t, bookCopy, people } from "@/data/mock-data";
import { inTab, useWork, type WorkItem } from "@/lib/work-store";

type Row = { item: WorkItem; info: (typeof blockedInfo)[string] };
const waitsOnYou = (r: Row) => r.info.waitingOn === "AS";

export function BlockedView() {
  const work = useWork();
  const [tab, setTab] = useState("all");

  // Open blocked items, live from the shared store. Done or snoozed items drop out.
  const rows: Row[] = work.items
    .filter((i) => inTab(i, "blocked") && blockedInfo[i.id])
    .map((item) => ({ item, info: blockedInfo[item.id] }));
  const shown = rows.filter((r) => (tab === "all" ? true : tab === "you" ? waitsOnYou(r) : !waitsOnYou(r)));
  const counts: Record<string, number> = { all: rows.length, you: rows.filter(waitsOnYou).length, people: rows.filter((r) => !waitsOnYou(r)).length };
  const tabs = t.tabs.map((x) => ({ ...x, count: counts[x.key] }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-none pr-4">
        <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
        <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        <div className="mt-3"><Tabs tabs={tabs} active={tab} onChange={setTab} label={t.tabsLabel} /></div>
      </div>

      <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
        <ScrollArea>
          {shown.length ? (
            <div role="tabpanel" className="flex flex-col gap-4 pt-1">
              {shown.map((r) => <BlockedRow key={r.item.id} row={r} />)}
            </div>
          ) : (
            <div role="tabpanel" className="flex flex-col items-center gap-3 pt-12 text-center">
              <h3 className="text-[16px] font-semibold">{t.emptyTitle}</h3>
              <p className="max-w-[420px] text-[14px] text-text-2">{t.empty[tab as keyof typeof t.empty]}</p>
              {tab !== "all" && <Button variant="secondary" onClick={() => setTab("all")}>{t.backToAll}</Button>}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

function BlockedRow({ row: { item, info } }: { row: Row }) {
  const work = useWork();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(cachedNudge(item.id)?.text ?? info.nudgeDraft ?? "");
  const Icon = SOURCE_ICON[item.src];
  const waiting = people[info.waitingOn];
  const you = waitsOnYou({ item, info });
  const nudged = work.nudged.has(item.id);
  const owner = people[item.owner].name;

  const approve = () => work.unblock([item.id], t.approveToast(owner));
  const onNudge = () => (nudged ? toast(nudgeLimits.already_nudged) : setOpen(true));
  const send = () => {
    setOpen(false);
    work.setNudged(item.id, true);
    toast(t.nudgeToast(waiting.name), () => work.setNudged(item.id, false));
  };

  return (
    <Card className="flex flex-wrap items-start gap-x-6 gap-y-4 p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={item.src}>
        <Icon size={20} />
      </span>

      <div className="min-w-[280px] flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[16px] font-semibold leading-6">
            <Link href={itemHref(item.id, "blocked")} className="rounded-sm text-espresso hover:text-flame hover:underline">{item.title}</Link>
          </h3>
          <Chip>{item.chip}</Chip>
          {work.bookings[item.id] && <Chip>{bookCopy.chipShort}</Chip>}
          {nudged && <Chip>{t.nudgedChip}</Chip>}
        </div>
        <p className="mt-1 text-[13px] text-text-2">{t.ownerLine(owner, info.blocking, info.reason)}</p>
        {item.why.stuck && (
          <p className="mt-2 flex gap-2 text-[13px] leading-5 text-[#0E3A66]">
            <Sparkle size={16} className="mt-0.5 shrink-0" />
            <span><b className="font-semibold">{t.whyStuck}</b> {item.why.stuck}</span>
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-6">
        <div>
          <p className="text-[12px] text-text-2">{t.waitingOn}</p>
          <div className="mt-1 flex items-center gap-2">
            <Avatar id={waiting.id} />
            <div className="min-w-0">
              <p className="text-[14px] font-medium leading-5">{waiting.name}{you && <span className="font-normal text-text-2"> {t.you}</span>}</p>
              <p className="text-[12px] text-text-2">{waiting.role}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {you ? (
            <>
              <Button onClick={approve}>{t.approve}</Button>
              <ButtonLink href={itemHref(item.id, "blocked")} variant="secondary">{t.openItem}</ButtonLink>
            </>
          ) : (
            <Button variant="secondary" onClick={onNudge}>{t.nudge}</Button>
          )}
          <IconButton label={t.bookSlot} onClick={() => work.openBook(item.id)}>
            <CalendarBlank size={16} />
          </IconButton>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t.modalTitle(waiting.name)} titleId={`nudge-${item.id}`}>
        <p className="mt-1 text-[13px] text-text-2">{t.modalHint}</p>
        <label htmlFor={`draft-${item.id}`} className="mt-4 block text-[13px] font-medium">{t.draftLabel}</label>
        <textarea
          id={`draft-${item.id}`}
          data-autofocus
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-1 w-full resize-none rounded-control border border-line-strong bg-white p-3 text-[14px] leading-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
        />
        <p className="mt-1 text-[12px] text-text-2">{t.via} · {t.aiNote}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>{t.cancel}</Button>
          <Button onClick={send} disabled={!draft.trim()}>{t.send}</Button>
        </div>
      </Modal>
    </Card>
  );
}
