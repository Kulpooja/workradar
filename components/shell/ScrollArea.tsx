import type { ReactNode } from "react";

/** The one place a page scrolls. The browser page itself never scrolls.
 *  2px right padding keeps the scrollbar off the cards; the 4px left pad (pulled back with
 *  a negative margin) leaves room for focus rings; bottom padding keeps the last card visible. */
export function ScrollArea({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`-ml-1 min-h-0 flex-1 overflow-y-auto pb-4 pl-1 pr-0.5 ${className}`}>{children}</div>
  );
}
