import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { notFoundPage } from "@/data/mock-data";

export default function NotFound() {
  return (
    <Card className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <h2 className="text-[18px] font-semibold">{notFoundPage.title}</h2>
      <p className="text-[14px] text-text-2">{notFoundPage.body}</p>
      <ButtonLink href="/" className="mt-4">{notFoundPage.back}</ButtonLink>
    </Card>
  );
}
