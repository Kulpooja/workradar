// WorkRadar custom icons. Use Phosphor for everything else.

type P = { size?: number; className?: string; title?: string };

/** AI sparkle. The only icon used for AI, everywhere. Centred in a 24px box. */
export function Sparkle({ size = 18, className, title }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}
      role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d="M10 6Q11.35 12.15 17.5 13.5Q11.35 14.85 10 21Q8.65 14.85 2.5 13.5Q8.65 12.15 10 6ZM18.25 3Q18.84 5.67 21.5 6.25Q18.84 6.83 18.25 9.5Q17.66 6.83 15 6.25Q17.66 5.67 18.25 3ZM19 16Q19.36 17.64 21 18Q19.36 18.36 19 20Q18.64 18.36 17 18Q18.64 17.64 19 16Z" />
    </svg>
  );
}

/** Source tile: 32px, tile background, icon in text-3.
 *  GitHub → Phosphor GithubLogo · Slack → SlackLogo · Email → EnvelopeSimple
 *  Jira → this small "J" mark (Phosphor has no Jira icon). */
export function JiraMark({ size = 18, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 3l9 9-9 9-9-9z" />
      <path d="M12 8l4 4-4 4-4-4z" />
    </svg>
  );
}

/** The WorkRadar mark, used as the source tile for tasks created in WorkRadar. */
export function RadarMark({ size = 18, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 12l6-6" />
    </svg>
  );
}
