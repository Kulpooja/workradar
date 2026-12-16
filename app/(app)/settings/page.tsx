import { Suspense } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { Card } from "@/components/Card";
import { SettingsView } from "@/components/settings/SettingsView";

export default function SettingsPage() {
  return (
    <Suspense fallback={<Card className="h-[260px]" aria-hidden />}>
      <SettingsBody />
    </Suspense>
  );
}

// The server reads two things the browser can't: whether an API key is set, and the system instruction text.
async function SettingsBody() {
  await connection(); // read the key on every visit, not at build time
  const live = !!process.env.ANTHROPIC_API_KEY?.trim();
  const instruction = await readFile(path.join(process.cwd(), "docs", "system-instruction.md"), "utf8").catch(() => "");
  return <SettingsView live={live} instruction={instruction} />;
}
