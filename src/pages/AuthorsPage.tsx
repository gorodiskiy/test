import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/authors.css';
import { ARTICLES } from '../data/articles';
import { AUTHORS, AUTHOR_SLUGS, type AuthorSlug } from '../data/authors';
import { articlePath } from '../components/ArticleCard';
import { Avatar } from '../components/Avatar';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Reveal, rv, useReveal } from '../components/Reveal';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { SiteLink } from '../components/SiteLink';
import { useToast } from '../components/Toast';
import { cx } from '../lib/cx';
import { fmtDate } from '../lib/format';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const TOPICS = ['All', 'Proxies', 'Web Scraping', 'Tutorials', 'Reviews & Comparisons', 'AI', 'Marketing Automation'];
/** Reference year for "N yrs at Geonix" (the source hard-codes 2026). */
const CURRENT_YEAR = 2026;

const latestBy = (slug: AuthorSlug) =>
  ARTICLES.filter((a) => a.author === slug).sort((a, b) => b.date.localeCompare(a.date))[0];

function matches(slug: AuthorSlug, q: string, topic: string) {
  const a = AUTHORS[slug];
  const hay = (a.name + ' ' + a.role + ' ' + a.topics.join(' ') + ' ' + a.bio).toLowerCase();
  const first = topic.toLowerCase().split(' ')[0];
  return (!q || hay.includes(q)) && (topic === 'All' || a.topics.some((t) => t.toLowerCase().includes(first)));
}

function AuthorCard({ slug, target }: { slug: AuthorSlug; target: boolean }) {
  const a = AUTHORS[slug];
  const l = latestBy(slug);
  const yrs = CURRENT_YEAR - Number(a.since);
  const [ref, shown] = useReveal<HTMLElement>();
  const bioRef = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(true);

  // "Read more" only when the 3-line clamp actually hides text
  useLayoutEffect(() => {
    const bio = bioRef.current;
    if (bio && bio.scrollHeight <= bio.clientHeight + 2) setClamped(false);
  }, []);

  return (
    <article ref={ref} className={cx('card ac', rv(shown), open && 'open', target && 'target')} id={slug}>
      <div className="top">
        <Avatar slug={slug} size="lg" />
        <div>
          <h3>{a.name}</h3>
          <div className="role">{a.role}</div>
        </div>
        <div className="soc">
          {a.linkedin && (
            <SiteLink aria-label={`${a.name} on LinkedIn`} title="LinkedIn">
              <Icon name="linkedin" className="sm" />
            </SiteLink>
          )}
          {a.x && (
            <SiteLink aria-label={`${a.name} on X (Twitter)`} title={`X (Twitter) · ${a.x}`}>
              <Icon name="xlogo" className="sm" />
            </SiteLink>
          )}
        </div>
      </div>
      <p className="bio" ref={bioRef}>
        {a.bio}
      </p>
      <button className="more" style={clamped ? undefined : { display: 'none' }} onClick={() => setOpen((o) => !o)}>
        {open ? 'Show less' : 'Read more'}
      </button>
      <div className="tps">
        {a.topics.map((t) => (
          <span key={t} className="pill">
            {t}
          </span>
        ))}
      </div>
      <div className="nums">
        <div>
          <b>{a.articles}</b>
          <span>articles</span>
        </div>
        <div>
          <b className="lav">{a.views}</b>
          <span>views</span>
        </div>
        <div>
          <b>{`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`}</b>
          <span>at Geonix</span>
        </div>
      </div>
      {l && (
        <Link className="latest" to={articlePath(l)}>
          <Cover article={l} chips={false} frags={false} />
          <div>
            <small>{`Latest · ${fmtDate(l.date)}`}</small>
            <b>{l.title}</b>
          </div>
        </Link>
      )}
      <div className="foot">
        <span className="dim" style={{ fontSize: 13 }}>
          {`Writing since ${a.since}`}
        </span>
        <Link to={`/?author=${slug}`} className="btn btn-ghost sm">
          View posts <Icon name="arrowR" className="sm" />
        </Link>
      </div>
    </article>
  );
}

export default function AuthorsPage() {
  useDocumentTitle('Meet our authors · Geonix Blog');
  const { toast } = useToast();
  const location = useLocation();
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All');
  const firstHash = useRef(true);

  // debounce the search field like the original (120ms)
  useEffect(() => {
    const t = window.setTimeout(() => setQuery(input), 120);
    return () => window.clearTimeout(t);
  }, [input]);

  const q = query.trim().toLowerCase();
  const list = AUTHOR_SLUGS.filter((k) => matches(k, q, topic));
  const target = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';

  // /authors#slug: highlight (via `target`) and scroll the card into view.
  // Layout effect so the initial 80ms timer starts at the same moment as in the source page.
  useLayoutEffect(() => {
    if (!target) return;
    const el = document.getElementById(target);
    if (!el) return;
    if (firstHash.current) {
      const t = window.setTimeout(() => {
        firstHash.current = false;
        el.scrollIntoView({ block: 'start' });
      }, 80);
      return () => window.clearTimeout(t);
    }
    el.scrollIntoView();
  }, [target, location.key]);

  const reset = () => {
    setInput('');
    setQuery('');
    setTopic('All');
  };

  return (
    <div className="pg-authors">
      <SiteHeader active="authors" />
      <main className="wrap">
        <nav className="crumbs" aria-label="Breadcrumbs">
          <Link to="/">Blog</Link>
          <Icon name="chevR" className="xs" />
          <b>Authors</b>
        </nav>
        <section className="hero">
          <div className="bg dots fade" />
          <div className="hero-g">
            <Reveal>
              <div className="eyebrow">Our team</div>
              <h1 className="h-display">
                Meet our <span className="lav">authors</span>
              </h1>
              <p className="lead">
                Technical writers, proxy infrastructure researchers, and scraping engineers who write for the Geonix
                blog.
              </p>
            </Reveal>
            <Reveal>
              <div className="faces">
                {AUTHOR_SLUGS.map((k) => (
                  <Link key={k} to={`#${k}`}>
                    <Avatar slug={k} />
                  </Link>
                ))}
              </div>
              <label className="field" style={{ height: 52 }}>
                <Icon name="search" className="sm" />
                <input
                  type="search"
                  placeholder="Search by name, role or topic…"
                  aria-label="Search authors"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
              </label>
            </Reveal>
          </div>
          <Reveal className="card glow-top stats">
            <div className="stat">
              <span className="ic">
                <Icon name="users" />
              </span>
              <div>
                <b>6</b>
                <span>Authors</span>
              </div>
            </div>
            <div className="stat">
              <span className="ic">
                <Icon name="pen" />
              </span>
              <div>
                <b>124</b>
                <span>Articles published</span>
              </div>
            </div>
            <div className="stat">
              <span className="ic">
                <Icon name="tag" />
              </span>
              <div>
                <b>8</b>
                <span>Topic categories</span>
              </div>
            </div>
            <div className="stat">
              <span className="ic">
                <Icon name="eye" />
              </span>
              <div>
                <b className="lav">2.4M</b>
                <span>Monthly readers</span>
              </div>
            </div>
          </Reveal>
        </section>

        <div className="bar">
          <h2>All authors</h2>
          <span className="cnt">
            Showing <b>{list.length}</b> of {AUTHOR_SLUGS.length} authors
          </span>
        </div>
        <div className="topics">
          {TOPICS.map((t) => (
            <button key={t} className={cx('topic', topic === t && 'on')} onClick={() => setTopic(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="agrid">
          {list.length ? (
            // Cards remount when the filter changes, so they fade in again and reset "Read more" (as in the original).
            list.map((k) => <AuthorCard key={`${k}|${q}|${topic}`} slug={k} target={target === k} />)
          ) : (
            <div className="card empty">
              <div className="ei">
                <Icon name="users" />
              </div>
              <h4>No authors found</h4>
              <p>Try a different name or topic.</p>
              <button className="btn btn-ghost sm" onClick={reset}>
                Show all authors
              </button>
            </div>
          )}
        </div>

        <Reveal as="section" className="card glow-top hire">
          <div className="bg dots fade" />
          <div>
            <span className="pill acc">
              <Icon name="pen" className="xs" />
              We're hiring
            </span>
            <h3>
              Want to write for <span className="lav">Geonix?</span>
            </h3>
            <p>
              We're looking for technical writers with hands-on experience in proxies, web scraping, or data
              engineering. Flexible, remote, and well-paid.
            </p>
            <div className="acts">
              <a
                href="#"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Thanks! Application form opens in a new window');
                }}
              >
                Apply now <Icon name="arrowR" className="sm" />
              </a>
              <span className="dim" style={{ fontSize: 14 }}>
                Remote · Flexible hours
              </span>
            </div>
          </div>
          <div className="perks">
            <Perk icon="globe" title="Fully remote" text="Write from anywhere" />
            <Perk icon="clock" title="Flexible schedule" text="2–4 articles a month" />
            <Perk icon="brief" title="Paid per article" text="Plus bonuses for top reads" />
            <Perk icon="users" title="Editorial support" text="Engineers review every draft" />
          </div>
        </Reveal>
      </main>
      <SiteFooter />
    </div>
  );
}

function Perk({ icon, title, text }: { icon: 'globe' | 'clock' | 'brief' | 'users'; title: string; text: string }) {
  return (
    <div className="perk">
      <span className="ic">
        <Icon name={icon} className="sm" />
      </span>
      <div>
        <b>{title}</b>
        <span>{text}</span>
      </div>
    </div>
  );
}
