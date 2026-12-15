import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { HomeLink } from '../home-link';
import { type Locale, type Portfolio } from '@/lib/schema';
import { localizeParrot } from '@/lib/parrot-lines';
import { ParrotPerch } from './parrot';

interface Props {
  data: Portfolio;
  locale: Locale;
}

export function Footer({ data, locale }: Props) {
  return (
    <footer className="relative border-t border-[#1d1d1f] bg-night text-night-soft">
      <ParrotPerch lines={localizeParrot(data.parrot, locale).perch} />
      <div className="wrap flex min-h-[88px] items-center gap-6 text-[12px] max-[600px]:flex-col max-[600px]:justify-center max-[600px]:gap-3 max-[600px]:py-8 max-[600px]:text-center">
        <HomeLink
          className="text-[22px] leading-none font-bold tracking-[-2px] text-white hover:text-white"
          href={'/' + locale}
        >
          ag<span>.</span>
        </HomeLink>
        <span>
          © {new Date().getFullYear()} {data.profile.name}
        </span>
        <div className="ml-auto flex gap-6 max-[600px]:ml-0">
          <a
            className="flex items-center gap-1.5 hover:text-white"
            href={data.contact.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={15} />
            GitHub
          </a>
          <a
            className="flex items-center gap-1.5 hover:text-white"
            href={data.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin size={15} />
            LinkedIn
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}
