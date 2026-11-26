import Link from 'next/link';
import { ArrowUpRight, Github, Linkedin, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Locale, Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { SiteHeader } from './site-header';
import { ProjectCard } from './project-card';
import { ContactActions } from './contact-actions';
import { HomeLink } from './home-link';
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
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-content">
            <div className="hero-kicker">
              <span className="status-dot" />
              {text(data.profile.availability, locale)}
            </div>
            <div className="hero-identity">
              {data.profile.name}
              <span> / </span>
              {text(data.profile.role, locale)}
            </div>
            <h1>{text(data.profile.headline, locale)}</h1>
            <p className="hero-intro">{text(data.profile.intro, locale)}</p>
            <div className="hero-buttons">
              <Button asChild>
                <a href="#work">{t.viewWork}</a>
              </Button>
              <a className="text-link" href={'mailto:' + data.contact.email}>
                {t.email}
                <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="hero-meta">
              <span>
                <MapPin size={13} />
                {text(data.profile.location, locale)}
              </span>
              <span>React · TypeScript · Next.js</span>
            </div>
          </div>
        </section>
        <section id="experience" className="profile-section">
          <div className="wrap">
            <header className="section-head">
              <h2>{t.skillsExperience}</h2>
            </header>
            <div className="bento">
              <div className="tile tile-skills reveal">
                <div className="eyebrow">{t.skills}</div>
                <div className="skills-grid">
                  {data.skills.map((group, i) => (
                    <div key={i}>
                      <h3>{text(group.title, locale)}</h3>
                      <ul>
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              <div className="tile tile-exp reveal">
                <div className="eyebrow">{t.experience}</div>
                <ol className="timeline">
                  {data.experience.map((e) => (
                    <li key={e.company + e.start}>
                      <time>
                        {date(e.start)} — {e.end ? date(e.end) : t.present}
                      </time>
                      <h3>
                        {e.company}
                        <span>{text(e.role, locale)}</span>
                      </h3>
                      <p>{text(e.description, locale)}</p>
                    </li>
                  ))}
                </ol>
              </div>
              {data.languages.length > 0 && (
                <div className="tile tile-lang reveal">
                  <div className="eyebrow">{t.languages}</div>
                  <dl>
                    {data.languages.map((l) => (
                      <div key={l.name.en}>
                        <dt>{text(l.name, locale)}</dt>
                        <dd>{text(l.level, locale)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </section>
        <section id="work" className="work-section">
          <div className="wrap">
            <header className="section-head">
              <div className="eyebrow">{t.work}</div>
              <h2>{t.projectsIntro}</h2>
              <p>{t.projectsDesc}</p>
            </header>
            <div className="project-list">
              {[...featured, ...earlier].map((p) => (
                <ProjectCard key={p.slug} project={p} locale={locale} preview={preview} />
              ))}
            </div>
          </div>
        </section>
        <section id="about" className="about-section">
          <div className="wrap">
            <header className="section-head">
              <div className="eyebrow">{t.about}</div>
              <h2>{t.background}</h2>
            </header>
            <div className="bento">
              <div className="tile tile-about reveal">
                <p>{text(data.profile.about, locale)}</p>
              </div>
              <div className="tile tile-edu reveal">
                <div className="eyebrow">{t.education}</div>
                <strong>{data.education.school}</strong>
                <span>
                  {text(data.education.degree, locale)} · {data.education.period}
                </span>
                {data.certifications.length > 0 && (
                  <>
                    <div className="eyebrow">{t.certifications}</div>
                    {data.certifications.map((c) => (
                      <div key={c.name}>
                        <strong>{c.name}</strong>
                        <span>{c.issuer}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        <section id="contact" className="contact-section">
          <div className="wrap">
            <div className="eyebrow">{t.contact}</div>
            <h2>{t.contactTitle}</h2>
            <p>{t.contactDesc}</p>
            <a className="email-link" href={'mailto:' + data.contact.email}>
              {data.contact.email}
              <ArrowUpRight size={22} />
            </a>
            <ContactActions locale={locale} email={data.contact.email} />
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <HomeLink className="wordmark" href={'/' + locale}>
            ag<span>.</span>
          </HomeLink>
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
        </div>
      </footer>
    </>
  );
}
