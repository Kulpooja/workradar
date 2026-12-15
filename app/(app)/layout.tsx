import { Suspense } from "react";
import { ToastProvider } from "@/components/Toast";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
    <div className="flex h-screen gap-4 p-4">
      <Suspense fallback={<aside className="h-full w-[248px] shrink-0 rounded-drawer bg-espresso" />}>
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Suspense fallback={<div className="h-[72px] shrink-0 rounded-card border border-line bg-card" />}>
          <TopBar />
        </Suspense>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
    </ToastProvider>
  );
}
