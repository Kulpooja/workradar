import { Suspense } from "react";
import { ToastProvider } from "@/components/Toast";
import { WorkProvider } from "@/lib/work-store";
import { Sidebar } from "@/components/shell/Sidebar";
import { ErrorBanner } from "@/components/shell/ErrorBanner";
import { TopBar } from "@/components/shell/TopBar";

// The shell fills the viewport. Sidebar and top bar stay put; each page scrolls inside its body.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <WorkProvider>
      <div className="flex h-screen gap-4 overflow-hidden p-4">
        <Suspense fallback={<aside className="h-full w-[248px] shrink-0 rounded-drawer bg-espresso" />}>
          <Sidebar />
        </Suspense>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
          <Suspense fallback={<div className="h-[52px] shrink-0 rounded-card border border-line bg-card" />}>
            <TopBar />
          </Suspense>
          <Suspense fallback={null}>
            <ErrorBanner />
          </Suspense>
          <main className="flex min-h-0 flex-1 flex-col">{children}</main>
        </div>
      </div>
      </WorkProvider>
    </ToastProvider>
  );
}
