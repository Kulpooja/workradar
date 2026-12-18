import type { Metadata } from "next";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { ButtonLink } from "@/components/Button";
import { RadarMark } from "@/components/icons";
import { brand, walkthroughPage as t } from "@/data/mock-data";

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
        <ButtonLink href="/" variant="secondary">{t.openApp}</ButtonLink>
        <span className="text-[13px] text-text-2">{t.meta}</span>
      </div>

      <footer className="border-t border-line pt-4 text-[13px] text-text-2">
        {t.credit} · {t.scope}
      </footer>
    </main>
  );
}
