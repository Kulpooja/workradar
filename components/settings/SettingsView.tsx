"use client";
import { useRef, useState, type ReactNode } from "react";
import { CalendarBlank, EnvelopeSimple, GithubLogo, SlackLogo } from "@phosphor-icons/react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { Drawer } from "@/components/Drawer";
import { Modal } from "@/components/Modal";
import { Toggle } from "@/components/Toggle";
import { Sparkle, JiraMark } from "@/components/icons";
import { useToast } from "@/components/Toast";
import { onboardingPage, settingsPage as t, type AppSettings } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

const TOOL_ICON: Record<string, React.ComponentType<{ size?: number }>> = {
  slack: SlackLogo, jira: JiraMark, github: GithubLogo, email: EnvelopeSimple, calendar: CalendarBlank,
};

const field =
  "h-9 rounded-control border border-line-strong bg-white px-3 text-[14px] text-espresso outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame hover:border-[#BFB2A0]";

function Section({ id, title, subtitle, children }: { id: string; title: string; subtitle: string; children: ReactNode }) {
  return (
    <Card id={id} className="scroll-mt-1 p-5" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="text-[18px] font-semibold">{title}</h3>
      <p className="mt-0.5 text-[14px] text-text-2">{subtitle}</p>
      <div className="mt-3 divide-y divide-line">{children}</div>
    </Card>
  );
}

function Row({ title, desc, children }: { title: ReactNode; desc?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="text-[14px] font-medium">{title}</div>
        {desc && <div className="mt-0.5 text-[13px] text-text-2">{desc}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-3">{children}</div>
    </div>
  );
}

export function SettingsView({ live, instruction }: { live: boolean; instruction: string }) {
  const work = useWork();
  const toast = useToast();
  const { settings: s } = work;
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(t.sections[0].id);
  const [drawer, setDrawer] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [days, setDays] = useState<string | null>(null); // draft text while typing

  /** Save a change and offer Undo, which puts back exactly what was there. */
  const save = (patch: Partial<AppSettings>, message: string) => {
    const prev = work.settings;
    work.updateSettings(patch);
    toast(message, () => work.updateSettings(prev));
  };
  const setRule = (patch: Partial<AppSettings["rules"]>) => save({ rules: { ...s.rules, ...patch } }, t.rules.saved);

  const commitDays = () => {
    const n = Number(days);
    setDays(null);
    if (days !== null && Number.isInteger(n) && n >= 1 && n <= 30 && n !== s.rules.staleDays) setRule({ staleDays: n });
  };

  const goTo = (id: string) => {
    setActive(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  // Highlight the last section whose top has passed the top of the scroll area.
  const onScroll = () => {
    const box = scroller.current;
    if (!box) return;
    const top = box.getBoundingClientRect().top + 24;
    const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 4;
    const current = atEnd
      ? t.sections[t.sections.length - 1].id
      : [...t.sections].reverse().find((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? 1e9) <= top)?.id ?? t.sections[0].id;
    setActive((a) => (a === current ? a : current));
  };

  return (
    <div className="flex min-h-0 flex-1 gap-4">
      <nav aria-label={t.navLabel} className="w-[200px] shrink-0">
        <ul className="flex flex-col gap-1">
          {t.sections.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-current={active === x.id ? "true" : undefined}
                onClick={() => goTo(x.id)}
                className={`h-9 w-full cursor-pointer rounded-control px-3 text-left text-[14px] transition-colors ${
                  active === x.id ? "bg-white font-semibold text-espresso border border-line" : "border border-transparent font-medium text-text-2 hover:bg-flame-wash hover:text-[#8F2A00]"
                }`}
              >
                {x.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Same classes as ScrollArea, written out so the page can listen to its own scrolling. */}
      <div ref={scroller} onScroll={onScroll} className="-ml-1 scroll-thin scroll-lane min-h-0 flex-1 pb-4 pl-1">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
              <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
            </div>

            <Section id="tools" title={t.tools.title} subtitle={t.tools.subtitle}>
              {t.tools.rows.map((r) => {
                const Icon = TOOL_ICON[r.id];
                return (
                  <div key={r.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-tile text-text-3"><Icon size={20} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-medium">{r.name}</div>
                      <div className="mt-0.5 text-[13px] text-text-2">{r.reads}</div>
                    </div>
                    <Chip>{t.tools.connected}</Chip>
                    <span className="w-[110px] text-right text-[13px] text-text-2">{t.tools.synced}</span>
                    <button
                      type="button"
                      onClick={() => toast(t.tools.manageToast)}
                      className="cursor-pointer rounded-sm px-1 text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
                    >
                      {t.tools.manage}
                    </button>
                  </div>
                );
              })}
            </Section>

            <Section id="rules" title={t.rules.title} subtitle={t.rules.subtitle}>
              {t.rules.items.map((r) => (
                <Row key={r.key} title={r.title} desc={r.key === "stale" ? t.rules.staleDesc(s.rules.staleDays) : r.desc}>
                  {r.key === "stale" && (
                    <label className="flex items-center gap-2 text-[13px] text-text-2">
                      <span className="sr-only">{t.rules.daysLabel}</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        inputMode="numeric"
                        value={days ?? String(s.rules.staleDays)}
                        disabled={!s.rules.stale}
                        onChange={(e) => setDays(e.target.value)}
                        onBlur={commitDays}
                        onKeyDown={(e) => e.key === "Enter" && commitDays()}
                        className={`${field} w-[64px] disabled:opacity-50`}
                      />
                      {t.rules.daysUnit}
                    </label>
                  )}
                  <Toggle on={s.rules[r.key]} onChange={(on) => setRule({ [r.key]: on })} label={r.desc} />
                </Row>
              ))}
            </Section>

            <Section id="notifications" title={t.notifications.title} subtitle={t.notifications.subtitle}>
              <Row title={t.notifications.morning} desc={t.notifications.morningHint}>
                <input
                  type="time"
                  aria-label={t.notifications.morning}
                  value={s.morningTime}
                  onChange={(e) => e.target.value && save({ morningTime: e.target.value }, t.notifications.saved)}
                  className={field}
                />
              </Row>
              <Row title={t.notifications.digestTo}>
                <select
                  aria-label={t.notifications.digestTo}
                  value={s.digestTo}
                  onChange={(e) => save({ digestTo: e.target.value }, t.notifications.saved)}
                  className={`${field} cursor-pointer`}
                >
                  {t.notifications.digestOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Row>
              <Row title={t.notifications.nudge}>
                <span className="text-[14px] text-text-2">{t.notifications.nudgeNote}</span>
              </Row>
              <Row title={t.notifications.quiet} desc={t.notifications.quietHint}>
                <span className="text-[14px] font-medium">{t.notifications.quietValue}</span>
              </Row>
            </Section>

            <Section id="ai" title={t.ai.title} subtitle={t.ai.subtitle}>
              <Row title={s.ai ? t.ai.toggle : t.ai.toggleOff} desc={t.ai.toggleHint}>
                <Toggle on={s.ai} onChange={(on) => save({ ai: on }, t.notifications.saved)} label={t.ai.toggle} />
              </Row>
              <div className="py-3">
                <div className="flex items-start gap-3 rounded-card border border-ai-line bg-ai-bg p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-ai-icon text-white"><Sparkle size={18} /></span>
                  <p className="text-[14px]">{t.ai.note}</p>
                </div>
              </div>
              <Row title={live ? t.ai.modelLive : t.ai.modelCached}>
                <button
                  type="button"
                  onClick={() => setDrawer(true)}
                  className="cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
                >
                  {t.ai.view}
                </button>
              </Row>
            </Section>

            <Section id="demo" title={t.demo.title} subtitle={t.demo.subtitle}>
              <Row title={onboardingPage.replay} desc={onboardingPage.replayHint}>
                <ButtonLink href="/onboarding" variant="secondary">{onboardingPage.replay}</ButtonLink>
              </Row>
              <div className="py-3">
                <Button variant="secondary" onClick={() => setConfirmReset(true)}>{t.demo.reset}</Button>
              </div>
            </Section>
          </div>
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} title={t.ai.drawerTitle}>
        <p className="mb-3 text-[12px] text-text-2">{t.ai.readOnly}</p>
        {instruction ? (
          <pre className="whitespace-pre-wrap break-words rounded-control border border-line bg-tile p-3 font-mono text-[12px] leading-5 text-espresso">{instruction}</pre>
        ) : (
          <p className="text-[14px] text-text-2">{t.ai.missing}</p>
        )}
      </Drawer>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title={t.demo.confirmTitle} titleId="reset-title">
        <p className="mt-2 text-[14px] text-text-2">{t.demo.confirmBody}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>{t.demo.cancel}</Button>
          <Button onClick={() => { setConfirmReset(false); work.resetDemo(); toast(t.demo.toast); }}>{t.demo.confirm}</Button>
        </div>
      </Modal>
    </div>
  );
}
