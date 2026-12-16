import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScrollArea } from "@/components/shell/ScrollArea";
import { Card } from "@/components/Card";

export function generateStaticParams() {
  return [{ rest: ["not-found"] }]; // one sample address so the build can check the page
}

// Any address that is not a real page lands here and shows the 404 page inside the app shell.
export default function UnknownPage({ params }: { params: Promise<{ rest: string[] }> }) {
  return (
    <ScrollArea>
      <Suspense fallback={<Card className="h-[260px]" aria-hidden />}>
        <Missing params={params} />
      </Suspense>
    </ScrollArea>
  );
}

async function Missing({ params }: { params: Promise<{ rest: string[] }> }): Promise<never> {
  await params;
  notFound();
}
