"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";
import { IconButton } from "./Button";
import { ui } from "@/data/mock-data";

/** Right drawer: 460px, 16px inset, opens 0.3s, closes 0.22s, Esc + backdrop close. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  width = 460,
  headerAction,
  fixedTop,
  bodyClassName = "p-5",
  footerClassName = "flex justify-end gap-2",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
  headerAction?: ReactNode;
  /** Stays under the header while the body scrolls (tabs, for example). */
  fixedTop?: ReactNode;
  bodyClassName?: string;
  footerClassName?: string;
}) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const shown = open && entered;

  // Mount as soon as it opens (adjusting state during render is the React-approved way).
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      const r = requestAnimationFrame(() => {
        setEntered(true);
        (panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current)?.focus();
      });
      return () => cancelAnimationFrame(r);
    }
    const t = setTimeout(() => {
      setMounted(false);
      setEntered(false);
      returnTo.current?.focus?.();
    }, 220);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-[rgba(28,22,18,.35)]"
        style={{ opacity: shown ? 1 : 0, transition: `opacity ${shown ? 300 : 220}ms ease` }}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="absolute bottom-4 right-4 top-4 flex max-w-[calc(100vw-32px)] flex-col rounded-drawer bg-card shadow-[0_12px_40px_rgba(28,22,18,.18)] outline-none"
        style={{
          width,
          transform: shown ? "translateX(0)" : "translateX(calc(100% + 16px))",
          transition: `transform ${shown ? 300 : 220}ms cubic-bezier(.2,.7,.2,1)`,
        }}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          <div className="flex items-center gap-3">
            {headerAction}
            <IconButton label={ui.drawer.close} onClick={onClose}>
              <X size={18} />
            </IconButton>
          </div>
        </div>
        {fixedTop}
        <div className={`scroll-thin min-h-0 flex-1 overflow-y-auto ${bodyClassName}`}>{children}</div>
        {footer && <div className={`${footerClassName} border-t border-line px-5 py-4`}>{footer}</div>}
      </div>
    </div>
  );
}
