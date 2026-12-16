import { notFound } from "next/navigation";
import { ItemDetailView } from "@/components/item/ItemDetailView";
import { feed } from "@/data/mock-data";

export function generateStaticParams() {
  return feed.map((f) => ({ id: f.id }));
}

export default async function ItemDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = feed.find((f) => f.id === id);
  if (!item) notFound();
  return <ItemDetailView item={item} />;
}
