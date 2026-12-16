"use client";
import { useState } from "react";
import Link from "next/link";
import { FeedCard } from "@/components/FeedCard";
import { dashboardCopy as t, feedTabHref } from "@/data/mock-data";
import { inTab, useItemActions, useWork, type TabKey } from "@/lib/work-store";

type Tab = (typeof t.tabs)[number]["key"];


export function PriorityFeed() {
  const [tab, setTab] = useState<Tab>("priority");
  const work = useWork();
  const actions = useItemActions();
  const items = work.items.filter((i) => inTab(i, tab as TabKey)).slice(0, 3);

  return (
    <section>
      <div className="flex items-center justify-between border-b border-line">
        <div role="tablist" aria-label={t.feedTitle} className="flex gap-6">
          {t.tabs.map((x) => {
            const n = work.count(x.key as TabKey, x.count);
            const active = x.key === tab;
            return (
              <button
                key={x.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(x.key)}
                className={`-mb-px flex h-11 cursor-pointer items-center gap-2 border-b-2 text-[14px] font-medium transition-colors ${
                  active ? "border-flame text-espresso" : "border-transparent text-text-2 hover:text-espresso"
                }`}
              >
                {x.label}
                <span
                  className="rounded-pill px-2 text-[12px] font-semibold leading-5"
                  style={active ? { backgroundColor: "#FFE3D6", color: "#8A2A00" } : { backgroundColor: "#F3EEE6", color: "#6E645B" }}
                >
                  {n}
                </span>
              </button>
            );
          })}
        </div>
        <Link href={feedTabHref(tab)} className="rounded-sm text-[14px] font-medium text-flame hover:text-flame-hover hover:underline">
          {t.seeAll}
        </Link>
      </div>

      <div role="tabpanel" className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {items.length ? (
          items.map((item) => <FeedCard key={item.id} item={item} {...actions} />)
        ) : (
          <p className="text-text-2">{t.emptyTab}</p>
        )}
      </div>
    </section>
  );
}
