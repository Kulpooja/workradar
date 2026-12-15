"use client";
import { useState } from "react";
import { Bell } from "@phosphor-icons/react";
import { Button, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { AIBox } from "@/components/AIBox";
import { Avatar, AvatarStack } from "@/components/Avatar";
import { Drawer } from "@/components/Drawer";
import { ToastProvider, useToast } from "@/components/Toast";
import { FeedCard } from "@/components/FeedCard";
import { devPage as t, feed, fallbackSummary, people, type FeedItem } from "@/data/mock-data";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[18px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Demo() {
  const [drawer, setDrawer] = useState(false);
  const [log, setLog] = useState<string>("");
  const toast = useToast();
  const act = (a: string) => (i: FeedItem) => { setLog(t.actionLog(a, i.title)); if (a === "Open") setDrawer(true); };

  return (
    <main className="mx-auto max-w-[1100px] p-6">
      <h1 className="text-[24px] font-semibold">{t.title}</h1>
      <p className="text-text-2">{t.intro}</p>

      <Section title={t.sections.buttons}>
        <div className="flex flex-wrap items-center gap-3">
          <Button>{t.buttons.primary}</Button>
          <Button variant="secondary">{t.buttons.secondary}</Button>
          <Button disabled>{t.buttons.disabled}</Button>
          <IconButton label={t.buttons.icon}><Bell size={18} /></IconButton>
        </div>
      </Section>

      <Section title={t.sections.chips}>
        <div className="space-y-3">
          {t.chips.map((g) => (
            <div key={g.group} className="flex flex-wrap items-center gap-2">
              <span className="w-20 text-[12px] text-text-2">{g.group}</span>
              {g.items.map((c) => <Chip key={c}>{c}</Chip>)}
            </div>
          ))}
        </div>
      </Section>

      <Section title={t.sections.ai}>
        <AIBox>
          <p className="font-medium">{fallbackSummary.headline}</p>
          <p>{fallbackSummary.topBlocker}</p>
        </AIBox>
      </Section>

      <Section title={t.sections.avatars}>
        <div className="flex items-center gap-6">
          <div className="flex">{Object.keys(people).map((id) => <Avatar key={id} id={id} />)}</div>
          <AvatarStack ids={["VN", "MB", "IR"]} />
        </div>
      </Section>

      <Section title={t.sections.card}>
        <Card className="p-5">{t.cardText}</Card>
      </Section>

      <Section title={t.sections.overlays}>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDrawer(true)}>{t.openDrawer}</Button>
          <Button variant="secondary" onClick={() => toast(t.toastMessage, () => setLog("Undo"))}>{t.showToast}</Button>
        </div>
        {log && <p className="mt-2 text-[13px] text-text-2">{log}</p>}
      </Section>

      <Section title={t.sections.feed}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {feed.map((item) => (
            <FeedCard
              key={item.id}
              item={item}
              onOpen={act("Open")}
              onAssign={act("Assign")}
              onMarkDone={act("Mark Done")}
              onSnooze={act("Snooze")}
              onBookSlot={act("Book")}
              onOpenSource={act("Open source")}
            />
          ))}
        </div>
      </Section>

      <Drawer open={drawer} onClose={() => setDrawer(false)} title={t.drawerTitle}>
        <p>{t.drawerBody}</p>
      </Drawer>
    </main>
  );
}

export default function Page() {
  return <ToastProvider><Demo /></ToastProvider>;
}
