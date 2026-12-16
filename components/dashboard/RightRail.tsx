"use client";
import Link from "next/link";
import { EnvelopeSimple, GithubLogo, SlackLogo } from "@phosphor-icons/react";
import { AIBox } from "@/components/AIBox";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { JiraMark } from "@/components/icons";
import { useToast } from "@/components/Toast";
import { useWork } from "@/lib/work-store";
import { cachedAgenda, cachedDigest, cachedMeetingSuggestion } from "@/lib/ai-cache";
import { activity, bookCopy, dashboardCopy as t, meetingSuggestion, meetings, people, summaryStrip, yesterdayAssignments } from "@/data/mock-data";

const SRC = { GitHub: GithubLogo, Slack: SlackLogo, Email: EnvelopeSimple, Jira: JiraMark };

function Meetings() {
  const work = useWork();
  // Meetings booked from Book 15-Min Slot for today join the list in time order, with a Raise line for the item.
  const booked = Object.entries(work.bookings)
    .filter(([, b]) => b && b.day === "today")
    .map(([id, b]) => {
      const it = work.item(id);
      return { time: b!.time, title: bookCopy.meetingTitle(it?.title ?? id), with: [...b!.attendees.map((a) => people[a].name), "you"].join(", "), raise: it ? { title: it.title, chip: it.baseChip } : null, booked: true };
    });
  const all = [...meetings.map((m) => ({ ...m, booked: false })), ...booked].sort((a, b) => a.time.localeCompare(b.time));
  return (
    <Card className="p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[16px] font-semibold">{t.meetingsTitle}</h3>
        <span className="text-[12px] text-text-2">{t.meetingsSource}</span>
      </div>
      <ul className="mt-3 space-y-3">
        {all.map((m) => (
          <li key={`${m.time}-${m.title}`} className="flex gap-3">
            <span className="w-11 shrink-0 text-[13px] font-semibold">{m.time}</span>
            <div className="min-w-0">
              <p className="text-[14px] font-medium">{m.title}</p>
              <p className="text-[12px] text-text-2">{m.with}</p>
              {m.raise && (
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-text-2">
                  {t.raise} <span className="text-espresso">{m.raise.title}</span> <Chip>{m.raise.chip}</Chip>
                </p>
              )}
              {!m.booked && cachedAgenda(m.time) && <p className="mt-1 text-[12px] leading-4 text-[#0E3A66]">{cachedAgenda(m.time)}</p>}
            </div>
          </li>
        ))}
      </ul>
      <AIBox className="mt-4 p-3" label={t.meetingAiLabel}>
        <p className="text-[13px]">{cachedMeetingSuggestion ?? meetingSuggestion}</p>
      </AIBox>
    </Card>
  );
}

function Activity() {
  return (
    <Card className="p-5">
      <h3 className="text-[16px] font-semibold">{t.activityTitle}</h3>
      <div className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-flame">
        <span className="h-1.5 w-1.5 rounded-full bg-flame" />
        {t.activityNow}
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mt-3 rounded-control border border-ai-line bg-ai-bg p-3">
        <p className="text-[12px] font-semibold tracking-[.04em] text-[#0E3A66]">{summaryStrip.digestLabel}</p>
        <ul className="mt-1 space-y-1 text-[13px] leading-5">
          {cachedDigest.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-1 text-[12px] text-text-2">{summaryStrip.aiNote} · {summaryStrip.cachedNote}</p>
      </div>
      <ul className="mt-3 space-y-3">
        {activity.map((a) => {
          const Icon = SRC[a.src];
          return (
            <li key={a.time + a.text} className="flex items-start gap-3">
              <span className="w-10 shrink-0 pt-1 text-[12px] text-text-2">{a.time}</span>
              <Avatar id={a.who} />
              <p className="min-w-0 flex-1 text-[13px] leading-5">
                <span className="font-medium">{people[a.who].name}</span> {a.text}
              </p>
              <span title={a.src} className="pt-1 text-text-3"><Icon size={16} /></span>
            </li>
          );
        })}
      </ul>
      <Link href="/logs" className="mt-4 inline-block rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">
        {t.activityAll}
      </Link>
    </Card>
  );
}

function Yesterday() {
  const toast = useToast();
  return (
    <Card className="p-5">
      <h3 className="text-[16px] font-semibold">{t.yesterdayTitle}</h3>
      <ul className="mt-3 space-y-3">
        {yesterdayAssignments.map((y) => (
          <li key={y.task}>
            <div className="flex items-center gap-2">
              <Avatar id={y.who} />
              <span className="min-w-0 flex-1 truncate text-[14px]">{y.task}</span>
              <span className="text-[12px] text-text-2">{y.progress}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-espresso" style={{ width: `${y.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="mt-4 w-full" onClick={() => toast(t.nudgeToast, () => {})}>
        {t.nudge}
      </Button>
    </Card>
  );
}

export function RightRail() {
  return (
    <div className="flex flex-col gap-4">
      <Meetings />
      <Activity />
      <Yesterday />
    </div>
  );
}
