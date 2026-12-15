import type { HTMLAttributes } from "react";

/** White card, 1px line border, 12px radius. */
export function Card({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-card border border-line bg-card ${className}`} {...rest} />;
}
