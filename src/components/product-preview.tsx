import Image from 'next/image';
import {
  ArrowUpRight,
  Check,
  Flag,
  Layers,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  ToggleRight,
  Trophy,
} from 'lucide-react';
import type { Project, Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
export function ProductPreview({
  project,
  locale,
  preview = false,
}: {
  project: Project;
  locale: Locale;
  preview?: boolean;
}) {
  if (project.image)
    return (
      <div className="product-preview uploaded">
        <Image
          src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
          alt={project.name + ' — ' + labels[locale].screenshot}
          fill
          sizes="(max-width: 800px) 100vw, 1100px"
          unoptimized={preview}
        />
      </div>
    );
  // Clearly labelled illustrations until real screenshots are uploaded.
  return (
    <div
      className={'product-preview preview-' + project.slug}
      aria-label={project.name + ' interface illustration'}
    >
      <span className="illustration-label">
        {locale === 'ro'
          ? 'Previzualizare ilustrativă'
          : locale === 'ru'
            ? 'Иллюстрация интерфейса'
            : 'Illustrative preview'}
      </span>
      {project.slug === 'belot' ? (
        <div className="belot-mock">
          <div className="mock-top">
            <span className="belot-brand">
              ♠ belot<span>score</span>
            </span>
            <MoreHorizontal size={20} />
          </div>
          <div className="game-label">
            <span className="live-dot" /> GAME IN PROGRESS <span>Round 04</span>
          </div>
          <div className="score-pair">
            <div>
              <span>OUR TEAM</span>
              <strong>482</strong>
              <small>Alex & Dan</small>
            </div>
            <div className="score-vs">vs</div>
            <div>
              <span>THEIR TEAM</span>
              <strong>396</strong>
              <small>Maria & Ion</small>
            </div>
          </div>
          <div className="round-row">
            <span>Round 03</span>
            <span>
              162 <small>+ 20</small>
            </span>
            <span>0</span>
          </div>
          <div className="round-row">
            <span>Round 02</span>
            <span>82</span>
            <span>80</span>
          </div>
          <div className="mock-add">
            <Plus size={15} /> Add round
          </div>
          <div className="belot-bottom">
            <Trophy size={15} /> Every point counts.
          </div>
        </div>
      ) : project.slug === 'toggle-ctrl' ? (
        <div className="toggle-mock">
          <aside>
            <div className="toggle-brand">
              <Layers size={17} /> toggle ctrl<span>⌘ K</span>
            </div>
            <small>WORKSPACE</small>
            <div className="mock-selected">
              <Flag size={14} /> Feature flags <span>08</span>
            </div>
            <p>◎ &nbsp; Members</p>
            <p>▧ &nbsp; Environments</p>
            <p>⚙ &nbsp; Settings</p>
            <div className="workspace-avatar">
              A <span>Alexandr’s workspace</span>
            </div>
          </aside>
          <div className="toggle-main">
            <div className="mock-top">
              <small>Workspace / Feature flags</small>
              <span className="env-tag">● Production</span>
            </div>
            <h3>
              Feature flags <span>08</span>
            </h3>
            <p>Ship with confidence. Stay in control.</p>
            <div className="mock-search">
              <Search size={13} /> Search flags… <span>+ New flag</span>
            </div>
            {['new-dashboard', 'dark-mode', 'beta-checkout'].map((flag, i) => (
              <div className="flag-row" key={flag}>
                <span>
                  <b>{flag}</b>
                  <small>{i === 0 ? 'Updated just now' : 'Updated 2 days ago'}</small>
                </span>
                <span className={i === 2 ? 'flag-off' : 'flag-on'}>
                  <ToggleRight size={27} />
                </span>
              </div>
            ))}
            <small className="mock-footnote">
              Dashboard concept · feature rollout work in progress
            </small>
          </div>
        </div>
      ) : project.slug === 'intercon' ? (
        <div className="intercon-mock">
          <div className="mock-top">
            <b>
              intercon<span>↗</span>
            </b>
            <small>Explore &nbsp;&nbsp; Reviews &nbsp;&nbsp; Sign in</small>
          </div>
          <h3>
            Find your next
            <br />
            favorite place.
          </h3>
          <div className="business-search">
            <Search size={15} /> What are you looking for?
            <span>
              <MapPin size={12} /> Chișinău
            </span>
          </div>
          <div className="business-grid">
            {['The daily coffee', 'A little local', 'Studio collective'].map((name, i) => (
              <div key={name}>
                <div className={'business-art art-' + i}>
                  <span>{['☕', '✳', '↗'][i]}</span>
                </div>
                <b>{name}</b>
                <small>
                  <Star size={10} fill="currentColor" /> 4.8 · Local business
                </small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="friendo-mock">
          <span>FrienDo.</span>
          <h3>
            Ideas worth
            <br />
            sharing.
          </h3>
          <p>A space for stories, built with React & TypeScript.</p>
          <div>
            <Check /> Read. Write. Connect.
          </div>
        </div>
      )}
    </div>
  );
}
