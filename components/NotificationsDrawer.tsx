"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Drawer } from "@/components/Drawer";
import { SOURCE_ICON } from "@/components/FeedCard";
import { RadarMark } from "@/components/icons";
import { itemHref, notifications, notificationsCopy as t, people, type Notif } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

type TabKey = "all" | "action" | "mentions";

/** The bell panel: right drawer, 420px. Tabs, Today / Yesterday groups, actions that resolve in place. */
export function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const work = useWork();
  const [tab, setTab] = useState<TabKey>("all");
  const needsAction = (n: Notif) => n.needsAction && !work.notifDone[n.id];
  const filters: Record<TabKey, (n: Notif) => boolean> = { all: () => true, action: needsAction, mentions: (n) => n.mention };
  const counts: Record<TabKey, number> = {
    all: notifications.length,
    action: notifications.filter(needsAction).length,
    mentions: notifications.filter((n) => n.mention).length,
  };
  const shown = notifications.filter(filters[tab]);
  const groups = (["today", "yesterday"] as const).map((d) => ({ day: d, rows: shown.filter((n) => n.day === d) })).filter((g) => g.rows.length);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t.title}
      width={420}
      headerAction={
        <button
          type="button"
          onClick={work.markAllRead}
          disabled={work.unreadCount === 0}
          className="cursor-pointer rounded-sm text-[13px] font-medium text-flame hover:text-flame-hover hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:no-underline"
        >
          {t.markAll}
        </button>
      }
      footerClassName="flex justify-center"
      footer={<Link href="/logs" onClick={onClose} className="rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">{t.footer}</Link>}
    >
      <div role="tablist" aria-label={t.tabsLabel} className="-mt-1 mb-4 flex gap-5 border-b border-line">
        {t.tabs.map((x) => {
          const on = tab === x.key;
          return (
            <button
              key={x.key}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => setTab(x.key as TabKey)}
              className={`-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 pb-2 text-[14px] font-medium ${on ? "border-flame text-espresso" : "border-transparent text-text-2 hover:text-espresso"}`}
            >
              {x.label}
              <span className="rounded-pill bg-tile px-1.5 text-[12px] text-text-3">{counts[x.key as TabKey]}</span>
            </button>
          );
        })}
      </div>

      {groups.length === 0 ? (
        <div className="py-14 text-center">
          <CheckCircle size={32} className="mx-auto text-text-3" aria-hidden />
          <p className="mt-3 text-[16px] font-semibold">{t.emptyTitle}</p>
          <p className="mt-1 text-[14px] text-text-2">{t.empty[tab]}</p>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.day} aria-label={t.groups[g.day]} className="mb-4 last:mb-0">
            <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{t.groups[g.day]}</h3>
            <ul className="space-y-2">
              {g.rows.map((n) => <Row key={n.id} n={n} onClose={onClose} />)}
            </ul>
          </section>
        ))
      )}
    </Drawer>
  );
}

function Row({ n, onClose }: { n: Notif; onClose: () => void }) {
  const work = useWork();
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState("");
  const unread = work.isUnread(n.id);
  const done = work.notifDone[n.id];
  const Icon = (n.src === "WorkRadar" ? RadarMark : SOURCE_ICON[n.src]) as React.ComponentType<{ size?: number; className?: string }>;
  const href = n.item ? itemHref(n.item, "notifications") : undefined;
  const go = () => { work.markRead(n.id); onClose(); if (href) router.push(href); };
  const name = n.who === "WR" ? t.you : people[n.who].name;

  const act = (key: string, kind: string) => {
    if (kind === "open") go();
    else if (kind === "reply") setReplying(true);
    else work.runNotif(n, key);
  };
  const send = () => {
    if (!draft.trim()) return;
    work.runNotif(n, "reply", draft);
    setReplying(false);
    setDraft("");
  };

  return (
    <li className={`flex gap-3 rounded-card border p-3 ${unread ? "border-[#FFE3D6] bg-[#FFFBF8]" : "border-line bg-white"}`}>
      {n.who === "WR" ? (
        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tile text-text-3"><RadarMark size={16} /></span>
      ) : (
        <Avatar id={n.who} />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-5">
          <Icon size={14} className="mr-1.5 inline-block -translate-y-px text-text-3" />
          {unread && <span className="sr-only">{t.unreadLabel}. </span>}
          <span className="font-semibold">{name}</span> {n.text}{" "}
          {href ? (
            <Link href={href} onClick={() => { work.markRead(n.id); onClose(); }} className="rounded-sm font-medium text-flame hover:text-flame-hover hover:underline">{n.object}</Link>
          ) : (
            <span className="font-medium">{n.object}</span>
          )}
        </p>
        {n.quote && <blockquote className="mt-2 rounded-control bg-tile px-3 py-2 text-[13px] text-text-3">“{n.quote}”</blockquote>}
        <p className="mt-1.5 text-[12px] text-text-2">{n.date} · {n.time}</p>

        {done ? (
          <p className="mt-2 flex items-center gap-2 text-[13px]">
            <CheckCircle size={16} weight="fill" className="text-[#17663A]" aria-hidden />
            <span className="font-medium text-[#17663A]">{done.text || t.replyToast}</span>
            <button type="button" onClick={() => work.undoNotif(n.id)} className="cursor-pointer rounded-sm font-semibold text-flame hover:text-flame-hover hover:underline">{t.undo}</button>
          </p>
        ) : replying ? (
          <div className="mt-2">
            <label className="sr-only" htmlFor={`reply-${n.id}`}>{t.replyLabel}</label>
            <textarea
              id={`reply-${n.id}`}
              autoFocus
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }}
              placeholder={t.replyPlaceholder}
              className="w-full resize-none rounded-control border border-line-strong bg-white px-3 py-2 text-[14px] text-espresso outline-none placeholder:text-text-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
            />
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={send} disabled={!draft.trim()}>{t.send}</Button>
              <Button size="sm" variant="secondary" onClick={() => { setReplying(false); setDraft(""); }}>{t.cancel}</Button>
            </div>
          </div>
        ) : n.actions.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {n.actions.map((a) => (
              <Button key={a.key} size="sm" variant={a.primary ? "primary" : "secondary"} onClick={() => act(a.key, a.kind)}>{a.label}</Button>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}
