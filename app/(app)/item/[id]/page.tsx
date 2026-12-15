import { feed } from "@/data/mock-data";

export function generateStaticParams() {
  return feed.map((f) => ({ id: f.id }));
}

export default function ItemDetails() {
  return null;
}
