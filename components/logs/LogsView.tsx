"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarBlank, MagnifyingGlass } from "@phosphor-icons/react";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { FilterChip } from "@/components/FilterChip";
import { SOURCE_ICON } from "@/components/FeedCard";
import { RadarMark } from "@/components/icons";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { itemHref, logEvents, logPage as t, people, type LogDay, type LogEvent, type LogSource } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

const DAYS: LogDay[] = ["today", "yesterday", "dec13"];
const DEFAULT_DATE = t.dates[0];
const plain = (e: LogEvent) => `${people[e.who].name} ${e.segs.map((s) => (typeof s === "string" ? s : s.label)).join("")} ${e.ref} ${e.src}`.toLowerCase();

export function LogsView() {
  const work = useWork();
  const [query, setQuery] = useState("");
  const [sources, setSources] = useState<LogSource[]>([]); // empty = All
  const [date, setDate] = useState(DEFAULT_DATE);

  const all = useMemo(() => [...work.actionLog, ...logEvents], [work.actionLog]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((e) =>
      (date === "This week" || e.day === (date === "Today" ? "today" : "yesterday")) &&
      (!sources.length || sources.includes(e.src)) &&
      (!q || plain(e).includes(q)),
    );
  }, [all, query, sources, date]);

  const toggle = (s: string) => {
    if (s === "All") { setSources([]); return; }
    setSources((cur) => (cur.includes(s as LogSource) ? cur.filter((x) => x !== s) : [...cur, s as LogSource]));
  };
  const clear = () => { setQuery(""); setSources([]); setDate(DEFAULT_DATE); };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-none pr-4">
        <h2 className="text-[24px] font-semibold leading-8">{t.title}</h2>
        <p className="mt-1 text-[14px] text-text-2">{t.subtitle}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex h-8 w-[260px] items-center gap-2 rounded-control border border-line-strong bg-white px-3 text-text-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-flame">
            <MagnifyingGlass size={16} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t.filterLabel}
              placeholder={t.filterPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-[13px] text-espresso outline-none placeholder:text-text-2"
            />
          </label>
          <div role="group" aria-label={t.sourcesLabel} className="flex flex-wrap items-center gap-2">
            {t.sources.map((s) => {
              const on = s === "All" ? !sources.length : sources.includes(s as LogSource);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(s)}
                  className={`inline-flex h-8 cursor-pointer items-center rounded-pill border px-3 text-[13px] font-medium transition-colors ${
                    on ? "border-espresso bg-espresso text-white" : "border-[#CFC3B3] bg-white text-espresso hover:bg-flame-wash hover:text-[#8F2A00]"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <FilterChip icon={<CalendarBlank size={14} />} label={t.dateLabel} value={date} options={[...t.dates]} onPick={setDate} />
        </div>
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <ScrollArea>
          {shown.length ? (
            <div className="flex flex-col gap-4 pr-4">
              {DAYS.map((d) => {
                const rows = shown.filter((e) => e.day === d).sort((a, b) => b.time.localeCompare(a.time));
                if (!rows.length) return null;
                return (
                  <section key={d} aria-label={t.groupLabel[d]}>
                    <h3 className="mb-2 text-[13px] font-semibold text-text-2">{t.groupLabel[d]}</h3>
                    <Card>
                      <ul aria-label={t.listLabel}>
                        {rows.map((e) => <Row key={e.id} e={e} />)}
                      </ul>
                    </Card>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 pt-12 text-center">
              <h3 className="text-[16px] font-semibold">{t.emptyTitle}</h3>
              <p className="max-w-[420px] text-[14px] text-text-2">{t.emptyBody}</p>
              <Button variant="secondary" onClick={clear}>{t.clear}</Button>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

function Row({ e }: { e: LogEvent }) {
  const Icon = e.src === "WorkRadar" ? RadarMark : SOURCE_ICON[e.src];
  return (
    <li className="flex items-start gap-3 border-b border-line px-4 py-3 text-[14px] last:border-b-0 hover:bg-[#FBF8F3]">
      <span className="w-12 shrink-0 pt-1 text-[12px] text-text-2">{e.time}</span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-tile text-text-3" title={e.src}><Icon size={18} /></span>
      <Avatar id={e.who} />
      <p className="min-w-0 flex-1 pt-0.5 leading-5">
        <span className="font-medium">{e.src === "WorkRadar" && e.who === "AS" ? t.you : people[e.who].name}</span>{" "}
        {e.segs.map((s, i) =>
          typeof s === "string" ? (
            <span key={i}>{s}</span>
          ) : (
            <Link key={i} href={itemHref(s.id, "logs")} className="rounded-sm font-medium text-flame hover:text-flame-hover hover:underline">{s.label}</Link>
          ),
        )}
      </p>
      <span className="shrink-0 pt-1 text-[12px] text-text-2">{e.ref}</span>
    </li>
  );
}
