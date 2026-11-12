import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Github, Linkedin, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Locale, Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { SiteHeader } from './site-header';
import { ProjectCard } from './project-card';
import { ProductPreview } from './product-preview';
import { ContactActions } from './contact-actions';
import { DocumentLanguage } from './document-language';
export function PortfolioPage({
  data,
  locale,
  preview = false,
}: {
  data: Portfolio;
  locale: Locale;
  preview?: boolean;
}) {
  const t = labels[locale];
  const featured = data.projects.filter((p) => p.visible && p.featured);
  const earlier = data.projects.filter((p) => p.visible && !p.featured);
  const date = (value: string) =>
    new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(
      new Date(value + '-01T12:00:00Z'),
    );
  return (
    <>
      <DocumentLanguage locale={locale} />
      {preview && (
        <div className="preview-banner">
          {t.preview} · <Link href="/admin">Back to editor</Link>
        </div>
      )}
      <SiteHeader locale={locale} />
      <main id="main">
        <section className="hero">
          <div className="hero-kicker">
            <span className="status-dot" />
            {text(data.profile.availability, locale)}
          </div>
          <div className="hero-layout">
            <div>
              <div className="hero-identity">
                {data.profile.name}
                <span> / </span>
                {text(data.profile.role, locale)}
              </div>
              <h1>{text(data.profile.headline, locale)}</h1>
            </div>
            <div className="hero-aside">
              <p>{text(data.profile.intro, locale)}</p>
              <div className="hero-buttons">
                <Button asChild>
                  <a href="#work">
                    {t.viewWork}
                    <ArrowUpRight size={16} />
                  </a>
                </Button>
                <a className="text-link" href={'mailto:' + data.contact.email}>
                  {t.email}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>
              <MapPin size={13} />
              {text(data.profile.location, locale)}
            </span>
            <span className="hero-focus">
              React & TypeScript <span> / </span> Web & mobile
            </span>
            <a href="#work" className="scroll-cue" aria-label={t.viewWork}>
              <ArrowDown size={18} />
            </a>
          </div>
          <div className="hero-showcase" aria-hidden="true">
            {featured.slice(0, 3).map((project, index) => (
              <div className={'showcase-panel showcase-panel-' + index} key={project.slug}>
                <ProductPreview project={project} locale={locale} preview={preview} />
              </div>
            ))}
          </div>
        </section>
        <section id="work" className="work-section shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{t.work}</div>
              <h2>{t.projectsIntro}</h2>
            </div>
            <p>{t.projectsDesc}</p>
          </div>
          <div className="project-list">
            {featured.map((p, i) => (
              <ProjectCard key={p.slug} project={p} locale={locale} index={i} preview={preview} />
            ))}
          </div>
          {earlier.length > 0 && (
            <div className="earlier-work">
              <span className="eyebrow">{t.earlier}</span>
              {earlier.map((p) => (
                <Link
                  key={p.slug}
                  href={(preview ? '/admin/preview' : '') + '/' + locale + '/projects/' + p.slug}
                >
                  <strong>{p.name}</strong>
                  <span>{text(p.kind, locale)}</span>
                  <ArrowUpRight size={18} />
                </Link>
              ))}
            </div>
          )}
        </section>
        <section id="about" className="about-section">
          <div className="shell about-grid">
            <div className="about-intro">
              <div className="eyebrow">{t.about}</div>
              <h2>{t.background}</h2>
              <p>{text(data.profile.about, locale)}</p>
              <div className="education">
                <span className="eyebrow">{t.education}</span>
                <strong>{data.education.school}</strong>
                <span>
                  {text(data.education.degree, locale)} · {data.education.period}
                </span>
              </div>
            </div>
            <div className="experience-list">
              <div className="eyebrow">{t.experience}</div>
              {data.experience.map((e) => (
                <article key={e.company}>
                  <div className="experience-date">
                    {date(e.start)} — {e.end ? date(e.end) : t.present}
                  </div>
                  <h3>
                    {e.company}
                    <span>{text(e.role, locale)}</span>
                  </h3>
                  <p>{text(e.description, locale)}</p>
                </article>
              ))}
            </div>
            <div className="skills-block">
              <div className="eyebrow">{t.skills}</div>
              <div className="skills-grid">
                {data.skills.map((group, i) => (
                  <div key={i}>
                    <h3>{text(group.title, locale)}</h3>
                    <p>{group.items.join(' · ')}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="contact" className="contact-section shell">
          <div className="eyebrow">{t.contact}</div>
          <div className="contact-layout">
            <div>
              <h2>{t.contactTitle}</h2>
              <p>{t.contactDesc}</p>
            </div>
            <a className="contact-orb" href={'mailto:' + data.contact.email} aria-label={t.email}>
              <ArrowUpRight size={42} strokeWidth={1.3} />
            </a>
          </div>
          <a className="email-link" href={'mailto:' + data.contact.email}>
            {data.contact.email}
            <ArrowUpRight size={20} />
          </a>
          <ContactActions locale={locale} email={data.contact.email} />
        </section>
      </main>
      <footer className="site-footer shell">
        <Link className="wordmark" href={'/' + locale}>
          ag<span>.</span>
        </Link>
        <span>
          © {new Date().getFullYear()} {data.profile.name}
        </span>
        <div>
          <a href={data.contact.github} target="_blank" rel="noopener noreferrer">
            <Github size={15} />
            GitHub
          </a>
          <a href={data.contact.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={15} />
            LinkedIn
            <ArrowUpRight size={12} />
          </a>
        </div>
      </footer>
    </>
  );
}
