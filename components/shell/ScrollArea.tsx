import type { CSSProperties, ReactNode } from "react";

/** The one place a page scrolls. The browser page itself never scrolls.
 *  The scrollbar sits in its own 6px lane with 10px of padding before it (see .scroll-lane);
 *  the 4px left pad (pulled back with a negative margin) leaves room for focus rings;
 *  bottom padding keeps the last card visible. */
export function ScrollArea({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div style={style} className={`-ml-1 scroll-thin scroll-lane min-h-0 flex-1 pb-4 pl-1 ${className}`}>{children}</div>
  );
}
