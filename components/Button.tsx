import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control text-[14px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary"; size?: "md" | "sm" };

/** Primary (flame) or secondary (white, bordered). 40px tall, 8px radius. */
export function Button({ variant = "primary", size = "md", className = "", type = "button", ...rest }: Props) {
  const style =
    variant === "primary"
      ? "bg-flame text-white hover:bg-flame-hover"
      : "bg-white text-espresso border border-line-strong hover:bg-flame-wash hover:text-[#8F2A00]";
  return <button type={type} className={`${base} ${size === "sm" ? "h-9" : "h-10"} px-4 whitespace-nowrap ${style} ${className}`} {...rest} />;
}

/** 32×32 icon button. Always pass a label for screen readers. */
export function IconButton({
  label,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`${base} h-8 w-8 shrink-0 p-0 border border-[#D6CBBB] bg-white text-text-3 hover:bg-flame-wash hover:text-[#8F2A00] ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A link that looks like a Button. */
export function ButtonLink({
  variant = "primary",
  className = "",
  ...rest
}: ComponentProps<typeof Link> & { variant?: "primary" | "secondary" }) {
  const style =
    variant === "primary"
      ? "bg-flame text-white hover:bg-flame-hover"
      : "bg-white text-espresso border border-line-strong hover:bg-flame-wash hover:text-[#8F2A00]";
  return <Link className={`${base} h-10 px-4 ${style} ${className}`} {...rest} />;
}
