"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EnvelopeSimple, GithubLogo, SlackLogo, X } from "@phosphor-icons/react";
import { AIBox } from "@/components/AIBox";
import { Avatar } from "@/components/Avatar";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Checkbox } from "@/components/Checkbox";
import { Chip } from "@/components/Chip";
import { JiraMark, RadarMark } from "@/components/icons";
import { Tabs } from "@/components/Tabs";
import { useToast } from "@/components/Toast";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { useWork } from "@/lib/work-store";
import { cachedSearch } from "@/lib/ai-cache";
import {
  feed, people, searchDemo, searchExtraTasks, searchPage as copy,
  type SearchStatus, type SearchTask, type Source,
  itemHref,
} from "@/data/mock-data";

const SOURCE_ICON: Record<Source | "WorkRadar", React.ComponentType<{ size?: number }>> = {
  WorkRadar: RadarMark,
  GitHub: GithubLogo, Slack: SlackLogo, Email: EnvelopeSimple, Jira: JiraMark,
};

function feedStatuses(f: (typeof feed)[number]): SearchStatus[] {
  const c = f.chip.toLowerCase();
  const out: SearchStatus[] = [];
  if (c.startsWith("blocked")) out.push("Blocked");
  if (c.startsWith("in review")) out.push("In Review");
  if (c.includes("due today") || f.meta.some((m) => m.label === "Due" && m.value.startsWith("Today"))) out.push("Due Today");
  if (c.startsWith("stale")) out.push("Stale");
  return out;
}

const buildTasks = (items: ReturnType<typeof useWork>["items"]): SearchTask[] => [
  ...items.map((f) => ({
    id: f.id, src: f.src, ref: f.ref, title: f.title, chip: f.chip,
    waiting: f.meta.find((m) => m.label === "Waiting On")?.value.split(" · ")[0],
    people: f.assignees, statuses: f.status === "open" ? feedStatuses({ ...f, chip: f.baseChip }) : [], href: itemHref(f.id, "search"),
  })),
  ...searchExtraTasks,
];

function TaskRow({ t }: { t: SearchTask }) {
  const Icon = SOURCE_ICON[t.src];
  return (
    <Card className="flex items-center gap-3 px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={t.src}>
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold leading-5">
          {t.href ? (
            <Link href={t.href} className="rounded-sm hover:text-flame hover:underline">{t.title}</Link>
          ) : t.title}
        </h3>
        <p className="truncate text-[13px] text-text-2">
          {t.ref}{t.waiting ? ` · ${copy.waitingOn(t.waiting)}` : ""}
        </p>
      </div>
      <Chip>{t.chip}</Chip>
    </Card>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{title}</h2>
      {children}
    </section>
  );
}

export function SearchView() {
  const q = useSearchParams().get("q")?.trim() ?? "";
  const toast = useToast();
  const { items } = useWork();
  const [tab, setTab] = useState("all");
  const [personOn, setPersonOn] = useState(true);
  const [statuses, setStatuses] = useState<SearchStatus[]>(["Blocked"]);
  const [sources, setSources] = useState<Source[]>([...copy.sources]);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const tasks = useMemo(
    () => buildTasks(items).filter((t) =>
      (!personOn || t.people.includes("VN")) &&
      (t.src === "WorkRadar" || sources.includes(t.src)) &&
      (statuses.length === 0 || t.statuses.some((s) => statuses.includes(s)))),
    [items, personOn, sources, statuses],
  );
  const blocked = tasks.filter((t) => t.statuses.includes("Blocked"));
  const others = tasks.filter((t) => !t.statuses.includes("Blocked"));
  const noSources = sources.length === 0;
  const peopleCount = noSources ? 0 : 1;
  const logs = noSources ? [] : searchDemo.logs;

  const counts = { tasks: tasks.length, people: peopleCount, logs: logs.length };
  const tabs = [
    { key: "all", label: copy.tabs.all, count: counts.tasks + counts.people + counts.logs },
    { key: "tasks", label: copy.tabs.tasks, count: counts.tasks },
    { key: "people", label: copy.tabs.people, count: counts.people },
    { key: "logs", label: copy.tabs.logs, count: counts.logs },
  ];
  const showTasks = tab === "all" || tab === "tasks";
  const showPeople = (tab === "all" || tab === "people") && peopleCount > 0;
  const showLogs = (tab === "all" || tab === "logs") && logs.length > 0;
  const empty = !((showTasks && tasks.length) || showPeople || showLogs);

  const chips: { key: string; label: string; remove: () => void; restore: () => void }[] = [];
  if (personOn) chips.push({ key: "person", label: searchDemo.understoodAs[0].label, remove: () => setPersonOn(false), restore: () => setPersonOn(true) });
  if (statuses.length) {
    const prev = statuses;
    chips.push({ key: "status", label: `Status: ${statuses.join(", ")}`, remove: () => setStatuses([]), restore: () => setStatuses(prev) });
  }
  const removeChip = (c: (typeof chips)[number]) => { c.remove(); toast(copy.filterRemoved, c.restore); };
  const clearAll = () => { setPersonOn(false); setStatuses([]); setSources([...copy.sources]); };

  return (
    <ScrollArea>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-text-2">{copy.understood}</span>
          {chips.map((c) => (
            <span key={c.key} className="inline-flex h-8 items-center gap-1 rounded-pill border border-[#CFC3B3] bg-white pl-3 pr-1 text-[13px] font-medium">
              {c.label}
              <button
                type="button"
                aria-label={copy.removeChip(c.label)}
                onClick={() => removeChip(c)}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-text-2 hover:bg-flame-wash hover:text-[#8F2A00]"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>

        <AIBox label={copy.aiLabel}>
          <p>{cachedSearch.text}</p>
          <p className="mt-1 text-[12px] text-text-2">{copy.sourcesLabel} {cachedSearch.sources.join(" · ")}</p>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => toast(copy.nudgeToast, () => {})}
              className="cursor-pointer rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline"
            >
              {copy.nudge}
            </button>
            <ButtonLink variant="secondary" href={`${copy.openItemHref}?from=search`} className="!h-9">{copy.openItem}</ButtonLink>
          </div>
        </AIBox>

        <Tabs tabs={tabs} active={tab} onChange={setTab} label={copy.tabsLabel} />

        <div className="grid items-start gap-4 md:grid-cols-[185px_minmax(0,1fr)]">
          <Card className="space-y-5 p-4" aria-label={copy.panel.label}>
            <fieldset>
              <legend className="mb-2 text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{copy.panel.status}</legend>
              {copy.statuses.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-2 py-1 text-[14px]">
                  <Checkbox checked={statuses.includes(s)} onChange={() => setStatuses(toggle(statuses, s))} label={s} />{s}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{copy.panel.source}</legend>
              {copy.sources.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-2 py-1 text-[14px]">
                  <Checkbox checked={sources.includes(s)} onChange={() => setSources(toggle(sources, s))} label={s} />{s}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-[12px] font-semibold uppercase tracking-[.04em] text-text-2">{copy.panel.person}</legend>
              <label className="flex cursor-pointer items-center gap-2 py-1 text-[14px]">
                <Checkbox checked={personOn} onChange={() => setPersonOn(!personOn)} label={copy.personName} />{copy.personName}
              </label>
            </fieldset>
          </Card>

          <div className="flex min-w-0 flex-col gap-4">
            {empty ? (
              <Card className="flex flex-col items-center gap-4 px-6 py-12 text-center">
                <p className="text-[16px] font-semibold">{copy.empty(q || searchDemo.query)}</p>
                <Button variant="secondary" onClick={clearAll}>{copy.clear}</Button>
              </Card>
            ) : (
              <>
                {showTasks && blocked.length > 0 && (
                  <Group title={copy.groups.blocked}>{blocked.map((t) => <TaskRow key={t.id} t={t} />)}</Group>
                )}
                {showTasks && others.length > 0 && (
                  <Group title={copy.groups.tasks}>{others.map((t) => <TaskRow key={t.id} t={t} />)}</Group>
                )}
                {showPeople && (
                  <Group title={copy.groups.people}>
                    <Card className="flex items-center gap-3 px-4 py-3">
                      <Avatar id="VN" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-semibold leading-5">{people.VN.name}</p>
                        <p className="text-[13px] text-text-2">{copy.person.role}</p>
                      </div>
                      <span className="text-[13px] text-text-2">{copy.person.stats}</span>
                    </Card>
                  </Group>
                )}
                {showLogs && (
                  <Group title={copy.groups.logs}>
                    <Card className="divide-y divide-line">
                      {logs.map((l) => <p key={l} className="px-4 py-3 text-[14px]">{l}</p>)}
                    </Card>
                  </Group>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
