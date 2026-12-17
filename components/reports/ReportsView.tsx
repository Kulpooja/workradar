"use client";
import { demoNow } from "@/lib/demo-clock";
import { useState } from "react";
import Link from "next/link";
import { Check, CaretRight } from "@phosphor-icons/react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { Sparkle } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { RadialGauge } from "@/components/reports/RadialGauge";
import { aiCached } from "@/lib/ai-cache";
import { reportsPage as t, timeToValue, trendColors, ui } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

// Title, then each section as a heading and short paragraphs.
const wu = aiCached.weekly_update;
const AI_DRAFT = [wu.title, ...wu.sections.map((s) => `${s.heading}\n${s.lines.join("\n")}`)].join("\n\n");

export function ReportsView() {
  const work = useWork();
  const toast = useToast();
  const [range, setRange] = useState("10D");
  const [draft, setDraft] = useState(AI_DRAFT);
  const [confirm, setConfirm] = useState(false);
  const [sent, setSent] = useState(false); // the card shows the sent state
  const [sentAt, setSentAt] = useState(""); // demo-clock time of the send
  const [inPast, setInPast] = useState(false); // the week is listed in Past Reports
  const edited = draft !== AI_DRAFT;

  const kpis = t.kpis.map((k) => (k.id === "blocked" ? { ...k, value: String(work.count("blocked", t.blockedFallback)) } : k));

  const regenerate = () => {
    const before = draft;
    setDraft(AI_DRAFT);
    toast(t.regenerateToast, () => setDraft(before));
  };
  const send = () => {
    setConfirm(false);
    setSent(true);
    setSentAt(demoNow().stamp);
    setInPast(true);
    work.logReport(true);
    toast(t.sentToast, unsend);
  };
  const unsend = () => { setSent(false); setInPast(false); work.logReport(false); };
  const startNew = () => {
    setSent(false);
    setDraft(AI_DRAFT);
    toast(t.newDraftToast);
  };

  return (
    <ScrollArea>
      <div className="flex flex-col gap-4 pr-4">
        <div>
          <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
          <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        </div>

        <section aria-labelledby="week-h" className="flex flex-col gap-3">
          <h3 id="week-h" className="text-[16px] font-semibold">{t.weekTitle}</h3>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {kpis.filter((k) => !t.gauges.some((g) => g.id === k.id)).map((k) => (
              <Card key={k.id} className="p-4">
                <p className="text-[13px] font-medium text-text-2">{k.label}</p>
                <p className="mt-2 text-[32px] font-semibold leading-9">{k.value}</p>
                <p className="mt-1 text-[12px]" style={{ color: k.tone === "good" ? "#17663A" : "#6E645B" }}>{k.sub}</p>
              </Card>
            ))}
          </div>
        </section>

        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[18px] font-semibold">{t.ttvTitle}</h3>
              <p className="mt-1 text-[13px] text-text-2">{t.ttvSub}</p>
            </div>
            <div role="group" aria-label={t.rangesLabel} className="flex rounded-control border border-line-strong p-0.5">
              {t.ranges.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={range === r}
                  onClick={() => { setRange(r); if (r !== "10D") toast(t.rangeToast); }}
                  className={`h-8 cursor-pointer rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                    range === r ? "bg-espresso text-white" : "text-text-2 hover:bg-flame-wash hover:text-[#8F2A00]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-start gap-8">
            <div className="min-w-[320px] flex-1">
              <div className="flex gap-2">
                {/* Left margin: the target note, on one line, centred on the dashed line and well clear of the bars. */}
                <div className="relative h-40 w-[72px] shrink-0" aria-hidden>
                  <span className="absolute right-0 translate-y-1/2 whitespace-nowrap text-[12px] leading-none text-text-2" style={{ bottom: `${(t.targetHours / t.axis[0]) * 100}%` }}>
                    {t.targetLabel}
                  </span>
                </div>
                <div className="flex h-40 flex-col justify-between text-right text-[12px] text-text-2" aria-hidden>
                  {t.axis.map((a) => <span key={a} className="leading-none">{a} h</span>)}
                </div>
                <div className="relative flex h-40 flex-1 items-end gap-3 border-b border-line">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-text-2"
                    style={{ bottom: `${(t.targetHours / t.axis[0]) * 100}%` }}
                  />
                  {timeToValue.bars.map((b) => (
                    <div key={b.label} className="flex h-full flex-1 items-end">
                      <div
                        className="w-full rounded-t-chip"
                        title={`${b.label}: ${b.hours} h`}
                        style={{ height: `${(b.hours / t.axis[0]) * 100}%`, backgroundColor: b.label === "Today" ? timeToValue.todayColor : timeToValue.color }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-2 flex gap-3 pl-[114px]">
                {timeToValue.bars.map((b) => (
                  <span key={b.label} className={`flex-1 text-center text-[12px] ${b.label === "Today" ? "font-semibold text-espresso" : "text-text-2"}`}>{b.label}</span>
                ))}
              </div>
            </div>
            <div className="min-w-[140px]">
              <p className="text-[32px] font-semibold leading-9">{t.bigValue}</p>
              <p className="mt-1 text-[13px] text-text-2">{t.bigLabel}</p>
              <p className="mt-2 text-[14px] font-semibold" style={{ color: trendColors.good }}>{t.delta}</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {t.gauges.map((g) => (
            <RadialGauge
              key={g.id}
              label={g.label}
              sub={g.sub}
              caption={g.caption}
              display={g.display}
              fill={g.lowerIsBetter ? 1 - g.value / g.max : g.value / g.max}
              targetFill={g.lowerIsBetter ? 1 - g.target / g.max : g.target / g.max}
              scaleStart={g.scaleStart}
              scaleEnd={g.scaleEnd}
              note={g.note(work.count("blocked", t.blockedFallback))}
              ariaLabel={`${g.label}: ${g.display}. ${g.sub}.`}
            />
          ))}
        </div>

        <Card className="border-ai-line bg-ai-bg p-5">
          {sent && (
            <div role="status" className="-mx-5 -mt-5 mb-4 flex items-center gap-3 rounded-t-card border-b border-[#BFE3CC] bg-[#E6F5EB] px-5 py-3 text-[14px] text-[#17663A]">
              <Check size={18} weight="bold" aria-hidden />
              <span className="flex-1 font-medium">{t.sentBanner(sentAt)}</span>
              <button type="button" onClick={unsend} className="cursor-pointer rounded-sm font-semibold underline-offset-2 hover:underline">{t.undo}</button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-ai-icon text-white"><Sparkle size={18} /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-[18px] font-semibold">{t.draftTitle}</h3>
                {edited && !sent && <Chip>{t.edited}</Chip>}
              </div>
              <p className="text-[13px] text-text-2">{t.draftSub}</p>
            </div>
          </div>
          <textarea
            aria-label={t.draftLabel}
            value={draft}
            readOnly={sent}
            onChange={(e) => setDraft(e.target.value)}
            rows={16}
            className="mt-4 w-full resize-y rounded-control border border-ai-line bg-white p-3 text-[14px] leading-6 text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          />
          <p className="mt-2 text-[12px] text-text-2">{sent ? t.sentNote : `${wu.note} · ${ui.ai.note}`}</p>
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="secondary" onClick={sent ? startNew : regenerate}>{sent ? t.newDraft : t.regenerate}</Button>
            {sent ? (
              <Button disabled className="gap-1.5"><Check size={16} weight="bold" aria-hidden />{t.sentButton}</Button>
            ) : (
              <Button onClick={() => setConfirm(true)}>{t.send}</Button>
            )}
          </div>
        </Card>

        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h3 className="text-[16px] font-semibold">{t.sourcesTitle}</h3>
            <p className="mt-1 text-[14px] text-text-2">{t.sourcesBody}</p>
          </div>
          <Link href="/logs" className="rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">{t.sourcesLink}</Link>
        </Card>

        <Card className="p-5">
          <h3 className="text-[16px] font-semibold">{t.pastTitle}</h3>
          <ul className="mt-2 divide-y divide-line">
            {[...(inPast ? [t.currentWeek] : []), ...t.past].map((w) => (
              <li key={w}>
                <button
                  type="button"
                  onClick={() => toast(t.pastToast)}
                  className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-control px-2 text-left text-[14px] hover:bg-flame-wash"
                >
                  <span className="flex-1 font-medium">{w}</span>
                  <Chip>{t.sent}</Chip>
                  <CaretRight size={16} className="text-text-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title={t.confirmTitle} titleId="send-update-title">
        <p className="mt-2 text-[14px] text-text-2">{t.confirmBody}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(false)}>{t.cancel}</Button>
          <Button data-autofocus onClick={send}>{t.confirm}</Button>
        </div>
      </Modal>
    </ScrollArea>
  );
}
