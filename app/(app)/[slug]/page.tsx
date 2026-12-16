import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { Card } from "@/components/Card";
import { designedPage, nav, settingsNav } from "@/data/mock-data";

// Sidebar links that are designed but not built all land here.
const slugs = [...nav.flatMap((g) => g.items), settingsNav]
  .map((i) => i.href.slice(1).split("?")[0])
  .filter((s) => s && s !== "feed" && s !== "blocked" && s !== "assigned" && s !== "reports" && s !== "logs" && s !== "settings"); // /feed and /blocked are real pages

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

// The page shell is static; only the part that reads the URL (params) sits inside Suspense.
export default function DesignedPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <ScrollArea>
      <Suspense fallback={<Card className="h-[260px]" aria-hidden />}>
        <DesignedBody params={params} />
      </Suspense>
    </ScrollArea>
  );
}

async function DesignedBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return (
    <Card className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <h2 className="text-[18px] font-semibold">{designedPage.title}</h2>
      <p className="text-[14px] text-text-2">{designedPage.body}</p>
      <ButtonLink href="/" className="mt-4">{designedPage.back}</ButtonLink>
    </Card>
  );
}
