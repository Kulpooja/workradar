"use client";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CalendarBlank, Check, EnvelopeSimple, GithubLogo, Plus, ShieldCheck, SlackLogo, X } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Button, IconButton } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Toggle } from "@/components/Toggle";
import { JiraMark, RadarMark } from "@/components/icons";
import {
  brand, defaultSettings, onboardingPage as t, onboardingRoles, onboardingTeam, people, settingsPage, STORAGE_KEY,
  type OnboardingFlagKey,
} from "@/data/mock-data";
import { saveOnboarding } from "@/lib/onboarding-save";
import { saveProfile } from "@/lib/profile";

const TOOL_ICON: Record<string, ComponentType<{ size?: number }>> = {
  slack: SlackLogo, jira: JiraMark, github: GithubLogo, email: EnvelopeSimple, calendar: CalendarBlank,
};
const TOOLS = settingsPage.tools.rows;
const TOTAL = t.steps.length;

type Member = { key: string; id?: string; name: string; role: string };
const startTeam = (): Member[] =>
  onboardingTeam.map((id) => ({ key: id, id, name: people[id].name, role: people[id].role }));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const field =
  "h-9 rounded-control border border-line-strong bg-white px-3 text-[14px] text-espresso outline-none hover:border-[#BFB2A0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";

/** Copies the flag choices into the app's Blocker Rules, so Settings shows the same thing. */
function applyToSettings(flags: Record<OnboardingFlagKey, boolean>) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const d = raw ? JSON.parse(raw) : {};
    const base = d && typeof d === "object" && !Array.isArray(d) ? d : {};
    const prev = { ...defaultSettings, ...(base.settings ?? {}) };
    const rules = { ...defaultSettings.rules, ...(prev.rules ?? {}), link: flags.blockers, phrases: flags.blockers, review: flags.reviews, stale: flags.stale };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...base, settings: { ...prev, rules } }));
  } catch { /* storage blocked: the app keeps its defaults */ }
}

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [tools, setTools] = useState<Record<string, "idle" | "busy" | "on">>({});
  const [team, setTeam] = useState<Member[]>(startTeam);
  const [flags, setFlags] = useState<Record<OnboardingFlagKey, boolean>>(
    () => Object.fromEntries(t.flags.items.map((f) => [f.key, f.on])) as Record<OnboardingFlagKey, boolean>,
  );
  const [leaving, setLeaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const newCount = useRef(0);

  // Move focus to the new step's title so keyboard and screen-reader users land in the right place.
  useEffect(() => { heading.current?.focus(); }, [step]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const connect = (id: string) => {
    setTools((s) => ({ ...s, [id]: "busy" }));
    timers.current.push(setTimeout(() => setTools((s) => ({ ...s, [id]: "on" })), 700));
  };
  const connectAll = () => TOOLS.forEach((r, i) => {
    if (tools[r.id]) return;
    setTools((s) => ({ ...s, [r.id]: "busy" }));
    timers.current.push(setTimeout(() => setTools((s) => ({ ...s, [r.id]: "on" })), 500 + i * 180));
  });
  const connectedIds = TOOLS.filter((r) => tools[r.id] === "on").map((r) => r.id);

  // What each step needs before Continue turns on. Everyone must pick something to move forward.
  const nameOk = name.trim().length > 0;
  const emailOk = EMAIL_RE.test(email.trim());
  const ready = [
    nameOk && emailOk,
    connectedIds.length > 0,
    team.length > 0 && team.every((m) => m.name.trim().length > 0),
    t.flags.items.some((f) => flags[f.key]),
  ][step - 1];
  const need = [t.welcome.need, t.tools.need, t.team.need, t.flags.need][step - 1];

  const finish = async () => {
    if (leaving) return;
    setLeaving(true);
    const chosen = t.flags.items.filter((f) => flags[f.key]).map((f) => f.key);
    applyToSettings(flags);
    saveProfile({ name: name.trim(), email: email.trim() });
    await saveOnboarding({ status: "completed", lastStep: step, tools: connectedIds, roles: team.map((m) => m.role), flags: chosen, fullName: name.trim(), email: email.trim() });
    router.push("/?welcome=1");
  };

  const next = () => {
    if (!ready) { if (step === 1) setEmailTouched(true); return; }
    if (step < TOTAL) setStep(step + 1); else finish();
  };

  return (
    <div className="flex min-h-screen gap-4 p-4">
      {/* Left: brand, step list and a short note. Same espresso panel as the app sidebar. */}
      <aside className="flex w-[300px] shrink-0 flex-col rounded-drawer bg-espresso px-5 py-6 text-white">
        <div className="flex items-center gap-2.5 text-[18px] font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-flame">
            <RadarMark size={18} />
          </span>
          {brand}
        </div>
        <p className="mt-8 text-[16px] font-semibold">{t.sideTitle}</p>
        <ol className="mt-4 space-y-1" aria-label={t.progressLabel}>
          {t.steps.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <li key={label}
                aria-current={current ? "step" : undefined}
                className={`relative flex h-10 items-center gap-3 rounded-control px-3 text-[14px] font-medium ${current ? "bg-[#2E251F] text-white" : done ? "text-white/80" : "text-white/50"}`}
              >
                {current && <span aria-hidden className="absolute bottom-0 left-0 top-0 w-[3px] rounded-full bg-flame" />}
                <span aria-hidden className={`flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold ${done ? "bg-flame text-white" : current ? "bg-white text-espresso" : "border border-white/30"}`}>
                  {done ? <Check size={12} weight="bold" /> : n}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
        <p className="mt-auto text-[13px] text-white/60">{t.sideNote}</p>
      </aside>

      {/* Right: the step itself. */}
      <main className="flex min-w-0 flex-1 flex-col rounded-drawer border border-line bg-card">
        <header className="flex items-center gap-4 border-b border-line px-8 py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-[13px] font-medium text-text-2">{t.stepLabel(step, TOTAL)}</p>
            <div className="flex max-w-[360px] gap-1.5" role="progressbar" aria-label={t.progressLabel} aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step}>
              {t.steps.map((s, i) => (
                <span key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < step ? "bg-flame" : "bg-tile"}`} />
              ))}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-8 py-8">
          <div className="mx-auto max-w-[720px]">
            {step === 1 && (
              <Welcome heading={heading}>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-medium">{t.welcome.nameLabel}</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.welcome.namePlaceholder}
                      autoComplete="name" required className={`${field} h-10`} />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-medium">{t.welcome.emailLabel}</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setEmailTouched(true)}
                      placeholder={t.welcome.emailPlaceholder} autoComplete="email" required
                      aria-invalid={emailTouched && !emailOk && email.length > 0}
                      aria-describedby="email-error"
                      className={`${field} h-10 ${emailTouched && !emailOk && email.length > 0 ? "border-[#A1170F]" : ""}`} />
                    <span id="email-error" className="min-h-[18px] text-[12px] text-[#A1170F]">
                      {emailTouched && !emailOk && email.length > 0 ? t.welcome.emailError : ""}
                    </span>
                  </label>
                </div>
                <p className="-mt-2 flex items-center gap-1.5 text-[13px] text-text-2"><ShieldCheck size={16} aria-hidden />{t.welcome.nameNote}</p>
              </Welcome>
            )}
            {step === 2 && (
              <Step heading={heading} title={t.tools.title} subtitle={t.tools.subtitle}
                aside={<span className="text-[13px] text-text-2">{t.tools.count(connectedIds.length, TOOLS.length)}</span>}>
                <ul className="divide-y divide-line rounded-card border border-line">
                  {TOOLS.map((r) => {
                    const Icon = TOOL_ICON[r.id];
                    const st = tools[r.id] ?? "idle";
                    return (
                      <li key={r.id} className="flex items-center gap-4 px-4 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-tile text-text-3"><Icon size={20} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium">{r.name}</p>
                          <p className="mt-0.5 text-[13px] text-text-2">{r.reads}</p>
                        </div>
                        {st === "on" ? (
                          <span aria-live="polite"><Chip>{t.tools.connected}</Chip></span>
                        ) : (
                          <Button variant="secondary" size="sm" onClick={() => connect(r.id)} disabled={st === "busy"} aria-label={`${t.tools.connect} ${r.name}`} className="w-[120px]">
                            {st === "busy" ? <><span className="spinner" aria-hidden />{t.tools.connecting}</> : t.tools.connect}
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-[13px] text-text-2">{t.tools.demoNote}</p>
                  {connectedIds.length < TOOLS.length && (
                    <button type="button" onClick={connectAll} className="cursor-pointer rounded-control text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">{t.tools.connectAll}</button>
                  )}
                </div>
              </Step>
            )}
            {step === 3 && (
              <Step heading={heading} title={t.team.title} subtitle={t.team.subtitle}
                aside={<span className="text-[13px] text-text-2">{t.team.count(team.length)}</span>}>
                <ul className="divide-y divide-line rounded-card border border-line">
                  {team.map((m) => (
                    <li key={m.key} className="flex items-center gap-3 px-4 py-2.5">
                      {m.id ? <Avatar id={m.id} /> : (
                        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tile text-text-3"><Plus size={14} /></span>
                      )}
                      {m.id ? (
                        <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{m.name}</span>
                      ) : (
                        <input aria-label={t.team.nameLabel} placeholder={t.team.namePlaceholder} value={m.name} autoFocus
                          onChange={(e) => setTeam((ts) => ts.map((x) => (x.key === m.key ? { ...x, name: e.target.value } : x)))}
                          className={`${field} min-w-0 flex-1`} />
                      )}
                      <select aria-label={t.team.roleLabel(m.name || t.team.newPerson)} value={m.role}
                        onChange={(e) => setTeam((ts) => ts.map((x) => (x.key === m.key ? { ...x, role: e.target.value } : x)))}
                        className={`${field} w-[200px] cursor-pointer`}>
                        {onboardingRoles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <IconButton label={t.team.remove(m.name || t.team.newPerson)} onClick={() => setTeam((ts) => ts.filter((x) => x.key !== m.key))}>
                        <X size={16} />
                      </IconButton>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between">
                  <Button variant="secondary" size="sm"
                    onClick={() => { newCount.current += 1; setTeam((ts) => [...ts, { key: `new-${newCount.current}`, name: "", role: onboardingRoles[2] }]); }}>
                    <Plus size={16} />{t.team.add}
                  </Button>
                  <p className="flex items-center gap-1.5 text-[13px] text-text-2"><ShieldCheck size={16} aria-hidden />{t.team.privacy}</p>
                </div>
              </Step>
            )}
            {step === 4 && (
              <Step heading={heading} title={t.flags.title} subtitle={t.flags.subtitle}>
                <ul className="divide-y divide-line rounded-card border border-line">
                  {t.flags.items.map((f) => (
                    <li key={f.key} className="flex items-center justify-between gap-4 px-4 py-3">
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium">{f.title}</p>
                        <p className="mt-0.5 text-[13px] text-text-2">{f.desc}</p>
                      </div>
                      <Toggle on={flags[f.key]} onChange={(on) => setFlags((s) => ({ ...s, [f.key]: on }))} label={f.title} />
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-card bg-tile p-4" aria-live="polite">
                  <p className="text-[12px] font-semibold tracking-[.04em]">{t.flags.summaryLabel}</p>
                  <p className="mt-1 text-[14px]">
                    {t.flags.items.some((f) => flags[f.key])
                      ? t.flags.summary(t.flags.items.filter((f) => flags[f.key]).map((f) => f.title))
                      : t.flags.summaryNone}
                  </p>
                </div>
              </Step>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-line px-8 py-4">
          {step > 1 ? <Button variant="secondary" onClick={() => setStep(step - 1)} disabled={leaving}>{t.back}</Button> : <span />}
          <div className="flex items-center gap-4">
            {!ready && <p className="text-[13px] text-text-2" aria-live="polite">{need}</p>}
            <Button onClick={next} disabled={leaving || !ready} aria-disabled={!ready}
              className="min-w-[160px] disabled:bg-[#E8DFD2]! disabled:text-[#8A7F74]! disabled:opacity-100!">
              {leaving && step === TOTAL ? <span className="spinner" aria-hidden /> : null}
              {step === 1 ? t.welcome.start : step === TOTAL ? t.finish : t.next}
            </Button>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Step({ heading, title, subtitle, aside, children }: {
  heading: React.RefObject<HTMLHeadingElement | null>; title: string; subtitle: string; aside?: ReactNode; children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-[24px] font-semibold">{title}</h1>
          <p className="mt-1 text-[14px] text-text-2">{subtitle}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Welcome({ heading, children }: { heading: React.RefObject<HTMLHeadingElement | null>; children: ReactNode }) {
  const w = t.welcome;
  return (
    <section className="flex flex-col gap-6">
      <div>
        <p className="text-[13px] font-medium text-flame">{w.eyebrow}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 max-w-[600px] text-[28px] font-semibold leading-tight">{w.title}</h1>
      </div>
      {children}
      <div>
        <p className="text-[14px] text-text-2">{w.body}</p>
        <ol className="mt-3 grid grid-cols-2 gap-3">
          {w.questions.map((q, i) => (
            <li key={q} className="flex items-center gap-3 rounded-card border border-line p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-tile text-[14px] font-semibold text-text-3">{i + 1}</span>
              <span className="text-[14px] font-medium">{q}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex gap-3 rounded-card border border-line bg-canvas p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-espresso text-white"><ShieldCheck size={18} /></span>
        <div>
          <p className="text-[12px] font-semibold tracking-[.04em]">{w.trustLabel}</p>
          <p className="mt-1 text-[14px] leading-5">{w.trust}</p>
        </div>
      </div>
    </section>
  );
}
