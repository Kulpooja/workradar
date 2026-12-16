"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ui } from "@/data/mock-data";

export type ToastAction = { label: string; onClick: () => void };
type ToastState = { message: string; onUndo?: () => void; action?: ToastAction; key: number } | null;
const ToastCtx = createContext<(message: string, onUndo?: () => void, action?: ToastAction) => void>(() => {});

/** Wrap the app once, then call useToast()(message, onUndo). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => setToast(null), []);
  const show = useCallback((message: string, onUndo?: () => void, action?: ToastAction) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, onUndo, action, key: Date.now() });
    timer.current = setTimeout(dismiss, 5000);
  }, [dismiss]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          onUndo={toast.onUndo ? () => { toast.onUndo?.(); dismiss(); } : undefined}
          action={toast.action ? { label: toast.action.label, onClick: () => { toast.action?.onClick(); dismiss(); } } : undefined}
        />
      )}
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/** Bottom-centre toast with an Undo link. */
export function Toast({ message, onUndo, action }: { message: string; onUndo?: () => void; action?: ToastAction }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-in fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-4 rounded-control bg-espresso px-4 py-3 text-[14px] text-white shadow-[0_8px_24px_rgba(28,22,18,.3)]"
    >
      <span>{message}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="cursor-pointer rounded-sm font-semibold text-flame underline-offset-2 hover:underline"
        >
          {action.label}
        </button>
      )}
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="cursor-pointer rounded-sm font-semibold text-flame underline-offset-2 hover:underline"
        >
          {ui.toast.undo}
        </button>
      )}
    </div>
  );
}
