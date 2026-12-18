import type { Metadata } from "next";
import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { ButtonLink } from "@/components/Button";
import { RadarMark } from "@/components/icons";
import { brand, onboardingPage, walkthroughPage as t } from "@/data/mock-data";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  openGraph: { title: t.metaTitle, description: t.metaDescription, images: [t.posterSrc] },
};

// Public page with the walkthrough video. It sits outside the (app) shell, so it needs no app state.
export default function WalkthroughPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[1040px] flex-col gap-6 px-4 py-10">
      <header className="flex items-center gap-2 text-[16px] font-semibold">
        <span className="flex h-8 w-8 items-center justify-center rounded-control bg-espresso text-white">
          <RadarMark size={18} />
        </span>
        {brand}
      </header>

      <div className="flex flex-col gap-2">
        <h1 className="text-[24px] font-semibold">{t.title}</h1>
        <p className="max-w-[720px] text-text-2">{t.intro}</p>
      </div>

      <div className="overflow-hidden rounded-card border border-line bg-espresso">
        <video
          className="aspect-video w-full"
          controls
          playsInline
          preload="metadata"
          poster={t.posterSrc}
          aria-label={t.videoLabel}
        >
          <source src={t.videoSrc} type="video/mp4" />
          {t.noVideo}
        </video>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <a
          href={t.videoSrc}
          download={t.downloadName}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-flame px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-flame-hover"
        >
          <DownloadSimple size={18} />
          {t.download}
        </a>
        <ButtonLink href="/" target="_blank" rel="noopener noreferrer" variant="secondary">
          {t.openApp}
          <span className="sr-only">{t.newTab}</span>
        </ButtonLink>
        <ButtonLink href="/onboarding" target="_blank" rel="noopener noreferrer" variant="secondary">
          {onboardingPage.walkthroughLink}
          <span className="sr-only">{t.newTab}</span>
        </ButtonLink>
        <span className="text-[13px] text-text-2">{t.meta}</span>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="project-links">
        <h2 id="project-links" className="text-[16px] font-semibold">{t.linksTitle}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-start justify-between gap-3 rounded-card border border-line bg-card p-4 transition-colors duration-150 hover:border-line-strong hover:bg-flame-wash"
              >
                <span className="flex flex-col gap-1">
                  <span className="text-[16px] font-semibold text-flame group-hover:text-flame-hover">{l.label}</span>
                  <span className="text-[13px] text-text-2">{l.note}</span>
                </span>
                <ArrowUpRight size={18} className="mt-0.5 shrink-0 text-text-3" aria-hidden />
                <span className="sr-only">{t.newTab}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-line pt-4 text-[13px] text-text-2">
        {t.credit} · {t.scope}
      </footer>
    </main>
  );
}
