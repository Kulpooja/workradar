"use client";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { ItemDetailView } from "@/components/item/ItemDetailView";
import { createTaskCopy as t } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

/** Finds the item in the shared store (mock feed or a task made with Create Task) and shows its Item Details. */
export function ItemRoute({ id }: { id: string }) {
  const work = useWork();
  const item = work.item(id);
  if (item) return <ItemDetailView item={item} />;
  if (!work.ready) return null; // saved tasks are read just after the first paint
  return (
    <ScrollArea>
      <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <h2 className="text-[18px] font-semibold">{t.notFoundTitle}</h2>
        <p className="text-[14px] text-text-2">{t.notFoundBody}</p>
        <ButtonLink href="/feed">{t.backToTodo}</ButtonLink>
      </Card>
    </ScrollArea>
  );
}
