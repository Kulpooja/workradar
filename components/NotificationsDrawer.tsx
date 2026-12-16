"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Drawer } from "@/components/Drawer";
import { SOURCE_ICON } from "@/components/FeedCard";
import { RadarMark } from "@/components/icons";
import { useToast } from "@/components/Toast";
import { arrivingNotif, itemHref, notificationsCopy as t, people, type Notif } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

type TabKey = "all" | "action" | "mentions";
type Status = "idle" | "loading" | "ready" | "error";
const LOAD_MS = 400; // how long the skeleton shows
const ACTION_MS = 600; // how long an action runs

/** Small light-orange button for the main action in a row (28px tall; never a solid fill inside the panel). */
function MainBtn({ busy, className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      type="button"
      aria-busy={busy || undefined}
      className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-chip border border-[#FFD2BD] bg-[#FFF1EA] px-2.5 text-[13px] font-medium text-[#B33500] transition-colors duration-150 hover:bg-[#FFE3D6] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#FFF1EA] ${className}`}
      {...rest}
    >
      {busy && <span aria-hidden className="spinner" />}
      {children}
    </button>
  );
}
/** Quiet text button for Open, View, Review, Cancel. */
function TextBtn({ className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`inline-flex h-7 cursor-pointer items-center rounded-chip px-1.5 text-[13px] font-medium text-text-2 hover:underline disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:no-underline ${className}`} {...rest} />;
}

/** The bell panel: right drawer, 420px. Tabs, Today / Yesterday groups, actions that resolve in place. */
export function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const work = useWork();
  const toast = useToast();
  const demo = useSearchParams().get("demo");
  const [tab, setTab] = useState<TabKey>("all");
  const [status, setStatus] = useState<Status>("idle");
  const retried = useRef(false);
  const list = demo === "empty" ? [] : work.notifs;

  // First open: skeleton for ~400ms, then the list (or the error with ?demo=error). Retry loads again, then says so.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open && status === "idle") setStatus("loading");
  }, [open, status]);
  useEffect(() => {
    if (status !== "loading") return;
    const id = setTimeout(() => {
      if (retried.current) { setStatus("ready"); toast(t.updatedToast); }
      else setStatus(demo === "error" ? "error" : "ready");
    }, LOAD_MS);
    return () => clearTimeout(id);
  }, [status, demo, toast]);
  const retry = () => { retried.current = true; setStatus("loading"); };

  const needsAction = (n: Notif) => n.needsAction && !work.notifDone[n.id];
  const filters: Record<TabKey, (n: Notif) => boolean> = { all: () => true, action: needsAction, mentions: (n) => n.mention };
  const counts: Record<TabKey, number> = { all: list.length, action: list.filter(needsAction).length, mentions: list.filter((n) => n.mention).length };
  const shown = list.filter(filters[tab]);
  const groups = (["today", "yesterday"] as const).map((d) => ({ day: d, rows: shown.filter((n) => n.day === d) })).filter((g) => g.rows.length);
  const ready = status === "ready";
  const allRead = work.unreadCount === 0;
  const empty = t.empty[tab];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t.title}
      width={420}
      headerAction={
        <span title={allRead ? t.markAllDisabled : undefined}>
          <button
            type="button"
            onClick={work.markAllRead}
            disabled={allRead || !ready}
            className="cursor-pointer rounded-sm text-[13px] font-medium text-flame hover:text-flame-hover hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:no-underline"
          >
            {t.markAll}
          </button>
        </span>
      }
      fixedTop={
        <div role="tablist" aria-label={t.tabsLabel} className="flex gap-5 border-b border-line px-5 pt-3">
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
                {ready && <span className="rounded-pill bg-tile px-1.5 text-[12px] text-text-3">{counts[x.key as TabKey]}</span>}
              </button>
            );
          })}
        </div>
      }
      bodyClassName="px-5 pb-5 pt-4"
      footerClassName="flex justify-center"
      footer={<Link href="/logs" onClick={onClose} className="rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">{t.footer}</Link>}
    >
      {(status === "idle" || status === "loading") && (
        <ul aria-busy aria-label={t.loading} className="space-y-2">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex gap-3 rounded-card border border-line p-3">
              <span className="shimmer-soft h-7 w-7 shrink-0 rounded-full" />
              <span className="min-w-0 flex-1 space-y-2 pt-1">
                <span className="shimmer-soft block h-3 w-11/12 rounded-chip" />
                <span className="shimmer-soft block h-3 w-2/3 rounded-chip" />
                <span className="shimmer-soft block h-3 w-1/4 rounded-chip" />
              </span>
            </li>
          ))}
        </ul>
      )}

      {status === "error" && (
        <div role="alert" className="py-14 text-center">
          <WarningCircle size={32} className="mx-auto text-[#A1170F]" aria-hidden />
          <p className="mt-3 text-[14px] text-text-3">{t.error}</p>
          <MainBtn onClick={retry} className="mt-4">{t.retry}</MainBtn>
        </div>
      )}

      {ready && groups.length === 0 && (
        <div className="py-14 text-center">
          {tab === "action" ? <CheckCircle size={32} className="mx-auto text-text-3" aria-hidden /> : <Bell size={32} className="mx-auto text-text-3" aria-hidden />}
          <p className="mt-3 text-[16px] font-semibold">{empty.title}</p>
          <p className="mt-1 text-[14px] text-text-2">{empty.body}</p>
        </div>
      )}

      {ready && groups.length > 0 && (
        <>
          {work.isUnread(arrivingNotif.id) && work.notifs[0]?.id === arrivingNotif.id && (
            <p role="status" className="mb-3 inline-block rounded-pill bg-flame-wash px-2.5 py-0.5 text-[12px] font-semibold text-[#8F2A00]">{t.newPill}</p>
          )}
          {groups.map((g) => (
            <section key={g.day} aria-label={t.groups[g.day]} className="mb-4">
              <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{t.groups[g.day]}</h3>
              <ul className="space-y-2">
                {g.rows.map((n) => <Row key={n.id} n={n} onClose={onClose} />)}
              </ul>
            </section>
          ))}
          <div className="flex justify-center">
            <TextBtn onClick={() => toast(t.olderToast)}>{t.showOlder}</TextBtn>
          </div>
        </>
      )}
    </Drawer>
  );
}

function Row({ n, onClose }: { n: Notif; onClose: () => void }) {
  const work = useWork();
  const router = useRouter();
  const demoFail = useSearchParams().get("demo") === "fail";
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState<string | null>(null); // the action key that is running
  const [fail, setFail] = useState<{ key: string; verb: string } | null>(null);
  const failedOnce = useRef(false); // ?demo=fail: the first try fails, Retry works
  const unread = work.isUnread(n.id);
  const done = work.notifDone[n.id];
  const Icon = (n.src === "WorkRadar" ? RadarMark : SOURCE_ICON[n.src]) as React.ComponentType<{ size?: number; className?: string }>;
  const href = n.item ? itemHref(n.item, "notifications") : undefined;
  const go = () => { work.markRead(n.id); onClose(); if (href) router.push(href); };
  const name = n.who === "WR" ? t.you : people[n.who].name;
  const fullText = `${name} ${n.text} ${n.object}`;

  /** Run an action: spinner and disabled for 600ms, then it happens (or, with ?demo=fail, fails once). */
  const run = (key: string, reply?: string) => {
    const a = n.actions.find((x) => x.key === key);
    setFail(null);
    setBusy(key);
    setTimeout(() => {
      setBusy(null);
      if (demoFail && !failedOnce.current) { failedOnce.current = true; setFail({ key, verb: a?.failVerb ?? "do that" }); return; }
      work.runNotif(n, key, reply);
      if (a?.kind === "reply") { setReplying(false); setDraft(""); }
    }, ACTION_MS);
  };
  const act = (key: string, kind: string) => {
    if (kind === "open") go();
    else if (kind === "reply") { setFail(null); setReplying(true); }
    else run(key);
  };
  const cancelReply = () => { setReplying(false); setDraft(""); setFail(null); };
  const replyKey = n.actions.find((a) => a.kind === "reply")?.key ?? "reply";
  const empty = !draft.trim();

  return (
    <li className={`flex gap-3 rounded-card border p-3 transition-colors hover:bg-[#FBF8F3] ${unread ? "border-[#FFE3D6] bg-[#FFFBF8]" : "border-line bg-white"}`}>
      {n.who === "WR" ? (
        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tile text-text-3"><RadarMark size={16} /></span>
      ) : (
        <Avatar id={n.who} />
      )}
      <div className="min-w-0 flex-1">
        <p title={fullText} className="line-clamp-2 text-[14px] leading-5 text-espresso">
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
        <p className="mt-1.5 text-[12px] text-[#8A7F73]">{n.date} · {n.time}</p>

        {done ? (
          <p className="mt-2 flex items-center gap-2 text-[13px]">
            <CheckCircle size={16} weight="fill" className="text-[#17663A]" aria-hidden />
            <span className="font-medium text-[#17663A]">{done.text || t.replyToast}</span>
            <button type="button" onClick={() => work.undoNotif(n.id)} className="cursor-pointer rounded-sm font-semibold text-flame hover:text-flame-hover hover:underline">{t.undo}</button>
          </p>
        ) : (
          <>
            {replying ? (
              <div
                className="mt-2"
                onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); cancelReply(); } }} // Esc closes the reply box, not the panel
              >
                <label className="sr-only" htmlFor={`reply-${n.id}`}>{t.replyLabel}</label>
                <textarea
                  id={`reply-${n.id}`}
                  autoFocus
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !empty && !busy) run(replyKey, draft); }}
                  placeholder={t.replyPlaceholder}
                  className="w-full resize-none rounded-control border border-line-strong bg-white px-3 py-2 text-[14px] text-espresso outline-none placeholder:text-text-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
                />
                <div className="mt-2 flex gap-1.5">
                  <span title={empty ? t.sendDisabled : undefined}>
                    <MainBtn onClick={() => run(replyKey, draft)} disabled={empty || !!busy} busy={!!busy}>{t.send}</MainBtn>
                  </span>
                  <TextBtn onClick={cancelReply} disabled={!!busy}>{t.cancel}</TextBtn>
                </div>
              </div>
            ) : n.actions.length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {n.actions.map((a) =>
                  a.kind === "open" ? (
                    <TextBtn key={a.key} onClick={() => act(a.key, a.kind)} disabled={!!busy}>{a.label}</TextBtn>
                  ) : (
                    <MainBtn key={a.key} onClick={() => act(a.key, a.kind)} disabled={!!busy} busy={busy === a.key}>{a.label}</MainBtn>
                  ),
                )}
              </div>
            ) : null}
            {fail && (
              <p role="alert" className="mt-2 flex items-center gap-2 text-[13px] text-[#A1170F]">
                <WarningCircle size={16} weight="fill" aria-hidden />
                <span>{t.failed(fail.verb)}</span>
                <button type="button" onClick={() => run(fail.key, draft)} disabled={!!busy} className="cursor-pointer rounded-sm font-semibold underline-offset-2 hover:underline disabled:opacity-60">{t.retry}</button>
              </p>
            )}
          </>
        )}
      </div>
    </li>
  );
}
