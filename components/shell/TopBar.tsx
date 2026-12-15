"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, MagnifyingGlass } from "@phosphor-icons/react";
import { Button, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { nav, pageMeta, settingsNav, topBar } from "@/data/mock-data";

export function TopBar() {
  const path = usePathname();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const key = path === "/" ? "/" : "/" + path.split("/")[1];
  const meta = pageMeta[key];
  const title = meta?.title ?? [...nav.flatMap((g) => g.items), settingsNav].find((i) => i.href === path)?.label ?? "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Card className="flex h-[72px] shrink-0 items-center gap-4 px-5">
      <h1 className="text-[24px] font-semibold">{title}</h1>

      <form
        role="search"
        className="mx-auto flex h-10 w-full max-w-[520px] items-center gap-2 rounded-control border border-line-strong bg-white px-3 text-text-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-flame"
        onSubmit={(e) => {
          e.preventDefault();
          const q = input.current?.value.trim();
          router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
        }}
      >
        <MagnifyingGlass size={18} />
        <input
          ref={input}
          type="search"
          aria-label={topBar.searchLabel}
          placeholder={topBar.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-[14px] text-espresso outline-none placeholder:text-text-2"
        />
        <kbd className="rounded-chip border border-line bg-tile px-1.5 text-[12px] font-medium text-text-2">{topBar.shortcut}</kbd>
      </form>

      <IconButton label={topBar.bell}><Bell size={16} /></IconButton>
      {meta?.action && <Button>{meta.action}</Button>}
    </Card>
  );
}
