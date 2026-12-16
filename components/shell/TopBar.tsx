"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { Button, IconButton } from "@/components/Button";
import { Card } from "@/components/Card";
import { PREV_KEY } from "@/components/shell/Breadcrumb";
import { useToast } from "@/components/Toast";
import { NotificationsDrawer } from "@/components/NotificationsDrawer";
import { dashboardCopy, doneBanner, nav, notificationsCopy, pageMeta, settingsNav, topBar } from "@/data/mock-data";
import { useWork } from "@/lib/work-store";

export function TopBar() {
  const path = usePathname();
  const router = useRouter();
  const toast = useToast();
  const work = useWork();
  const itemId = path.startsWith("/item/") ? path.split("/")[2] : undefined;
  const openItem = itemId ? work.item(itemId) : undefined;
  const input = useRef<HTMLInputElement>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const params = useSearchParams();
  const urlQuery = params.get("q") ?? "";
  // Remember the last page that is not an Item Details page, so the breadcrumb can send you back to it exactly (tab, filters, query).
  const here = path + (params.toString() ? `?${params.toString()}` : "");
  useEffect(() => {
    if (!path.startsWith("/item/")) { try { window.sessionStorage.setItem(PREV_KEY, here); } catch { /* ignore */ } }
  }, [path, here]);

  const target = path === "/search" ? urlQuery : "";
  const [value, setValue] = useState(target);
  const [seen, setSeen] = useState(target);
  if (seen !== target) { setSeen(target); setValue(target); } // follow the URL when it changes
  const key = path === "/" ? "/" : "/" + path.split("/")[1];
  const meta = pageMeta[key];
  const title = meta?.title ?? [...nav.flatMap((g) => g.items), settingsNav].find((i) => i.href === path)?.label ?? "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Card className="flex shrink-0 items-center gap-4 py-2 pl-4 pr-3">
      <h1 className="whitespace-nowrap text-[18px] font-semibold">{title}</h1>

      <form
        role="search"
        className="flex h-9 w-full max-w-[420px] flex-1 items-center gap-2 rounded-control border border-line-strong bg-white px-3 text-text-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-flame"
        onSubmit={(e) => {
          e.preventDefault();
          const q = value.trim();
          router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
        }}
      >
        <MagnifyingGlass size={18} />
        <input
          ref={input}
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label={topBar.searchLabel}
          placeholder={topBar.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-[14px] text-espresso outline-none placeholder:text-text-2"
        />
        <kbd className="rounded-chip border border-line bg-tile px-1.5 text-[12px] font-medium text-text-2">{topBar.shortcut}</kbd>
      </form>

      <div className="ml-auto flex items-center gap-2">
        <IconButton label={notificationsCopy.bellLabel(work.unreadCount)} className={`relative ${bellOpen ? "!bg-tile" : ""}`} aria-haspopup="dialog" aria-expanded={bellOpen} onClick={() => setBellOpen(true)}>
          <Bell size={16} />
          {work.unreadCount > 0 && (
            <span aria-hidden className="absolute right-[7px] top-[6px] box-border h-2 w-2 rounded-full border-2 border-white bg-[#FF6B35]" />
          )}
        </IconButton>
        {meta?.action && (
          <Button
            size="sm"
            variant={itemId && openItem?.status === "done" ? "secondary" : "primary"}
            className="gap-1.5"
            onClick={() => {
              if (path === "/assigned") work.openCreate();
              else if (meta.create) work.openCreateTask();
              else if (!itemId) toast(meta.toast ?? dashboardCopy.createTaskToast);
              else if (openItem?.status === "done") work.reopen([itemId]);
              else work.requestDone([itemId]);
            }}
          >
            {meta.plus && <Plus size={16} />}
            {itemId && openItem?.status === "done" ? doneBanner.reopen : meta.action}
          </Button>
        )}
      </div>
      <NotificationsDrawer open={bellOpen} onClose={() => setBellOpen(false)} />
    </Card>
  );
}
