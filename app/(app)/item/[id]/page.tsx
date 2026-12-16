import { Suspense } from "react";
import { ItemRoute } from "@/components/item/ItemRoute";
import { feed } from "@/data/mock-data";

export function generateStaticParams() {
  return feed.map((f) => ({ id: f.id }));
}

// Tasks made with Create Task have ids that are not known at build time, so the id is read inside Suspense.
async function Item({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ItemRoute id={id} />;
}

export default function ItemDetails({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <Item params={params} />
    </Suspense>
  );
}
