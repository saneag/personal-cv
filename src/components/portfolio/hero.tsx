import { ArrowUpRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type Locale, type Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { PixelScene } from './pixel-scene';

interface Props {
  data: Portfolio;
  locale: Locale;
}

export function Hero({ data, locale }: Props) {
  const t = labels[locale];
  return (
    <section className="relative flex min-h-[calc(100svh-48px)] items-center justify-center overflow-hidden bg-background px-6 pt-20 pb-24 text-center text-[#f5f5f7] [color-scheme:dark] [--ink:#f5f5f7] [--ink-soft:#a1a1a6] [--foreground:#f5f5f7] [--background:#101011] max-[600px]:pt-8 max-[600px]:pb-16">
      <PixelScene />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,light-dark(transparent,rgba(0,0,0,0.6)),transparent_100%)]"
      />
      <div className="relative z-10 max-w-[920px] [text-shadow:0_1px_12px_light-dark(transparent,rgba(0,0,0,0.85))]">
        <div className="inline-flex items-center gap-2 rounded-full bg-[color:light-dark(rgba(0,0,0,0.4),rgba(255,255,255,0.08))] px-3.5 py-[7px] text-[13px] text-white/90 shadow-[0_0_0_1px_light-dark(rgba(255,255,255,0.22),rgba(255,255,255,0.08)),inset_0_1px_0_light-dark(rgba(255,255,255,0.2),transparent)] backdrop-blur-[10px]">
          <span
            className="size-[7px] animate-status-pulse rounded-full bg-[#30d158] shadow-[0_0_0_4px_rgba(48,209,88,0.2)] motion-reduce:animate-none data-[available=false]:animate-none data-[available=false]:bg-[#8e8e93] data-[available=false]:shadow-[0_0_0_4px_rgba(142,142,147,0.2)]"
            data-available={data.profile.available}
          />
          {data.profile.available ? t.availableStatus : t.unavailableStatus}
        </div>
        <div className="mt-9 mb-3.5 text-[21px] font-semibold tracking-[-0.03em]">
          {data.profile.name}
          <span className="mx-1.5 font-normal text-[#c7c7cc]"> / </span>
          {text(data.profile.role, locale)}
        </div>
        <h1 className="[text-shadow:none] bg-[linear-gradient(120deg,var(--ink)_30%,light-dark(#3a3a8c,#b4b4ff)_70%,light-dark(#7a3fb5,#d5a1ff))] bg-clip-text pb-[0.06em] text-[length:clamp(48px,8vw,96px)] leading-[1.03] font-bold tracking-[-0.06em] text-balance text-transparent selection:text-(--ink)">
          {text(data.profile.headline, locale)}
        </h1>
        <p className="mx-auto mt-7 max-w-[700px] text-[length:clamp(18px,2vw,23px)] leading-[1.45] tracking-[-0.02em] text-[#f5f5f7]">
          {text(data.profile.intro, locale)}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 max-[600px]:flex-col max-[600px]:gap-y-3">
          <Button
            asChild
            className="h-12 rounded-[980px] bg-brand max-[600px]:w-full max-[600px]:max-w-[320px] px-[26px] text-[17px] font-normal text-white hover:bg-[#0077ed]"
          >
            <a href="#projects">{t.viewWork}</a>
          </Button>
          <a
            className="inline-flex h-12 items-center gap-1.5 rounded-[980px] bg-[color:light-dark(rgba(0,0,0,0.4),rgba(255,255,255,0.14))] px-[26px] text-[17px] text-white shadow-[0_0_0_1px_light-dark(rgba(255,255,255,0.22),rgba(255,255,255,0.25)),inset_0_1px_0_light-dark(rgba(255,255,255,0.2),transparent)] backdrop-blur-md transition-colors hover:bg-[color:light-dark(rgba(0,0,0,0.55),rgba(255,255,255,0.24))] max-[600px]:w-full max-[600px]:max-w-[320px] max-[600px]:justify-center"
            href={'mailto:' + data.contact.email}
          >
            {t.email}
            <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="mt-11 flex flex-wrap justify-center gap-3 text-[13px] text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:light-dark(rgba(0,0,0,0.4),rgba(0,0,0,0.55))] px-3 py-1.5 shadow-[0_0_0_1px_light-dark(rgba(255,255,255,0.22),rgba(255,255,255,0.15)),inset_0_1px_0_light-dark(rgba(255,255,255,0.2),transparent)] backdrop-blur-md">
            <MapPin size={13} />
            {text(data.profile.location, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:light-dark(rgba(0,0,0,0.4),rgba(0,0,0,0.55))] px-3 py-1.5 shadow-[0_0_0_1px_light-dark(rgba(255,255,255,0.22),rgba(255,255,255,0.15)),inset_0_1px_0_light-dark(rgba(255,255,255,0.2),transparent)] backdrop-blur-md">
            React · TypeScript · Next.js
          </span>
        </div>
      </div>
    </section>
  );
}
