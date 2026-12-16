import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/article.css';
import { FEATURED_ARTICLE, getArticle, type Article } from '../data/articles';
import { AUTHORS } from '../data/authors';
import { ArticleCard } from '../components/ArticleCard';
import { ProxyCompareTable, RotationTable, StatusTable } from '../components/ArticleTables';
import { Avatar } from '../components/Avatar';
import { Cover } from '../components/Cover';
import { Icon, type IconName } from '../components/Icon';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { SiteLink } from '../components/SiteLink';
import { useToast } from '../components/Toast';
import { cx } from '../lib/cx';
import { useDocumentTitle } from '../lib/useDocumentTitle';

/*
 * Single article template. Every /articles/:slug renders this same article
 * (the demo has one full body). To render real posts, load the article by `slug`
 * (useParams) and replace the prose JSX below with your CMS HTML/MDX renderer.
 */

/** Sections listed in the TOC (ids match the <h2>s in the prose). */
const SECTIONS = [
  { id: 'introduction', title: 'Introduction' },
  { id: 'what-are', title: 'What are residential proxies?' },
  { id: 'how-they-work', title: 'How they work' },
  { id: 'compare', title: 'Residential vs other proxy types' },
  { id: 'setup', title: 'Step-by-step setup' },
  { id: 'best-practices', title: 'Best practices' },
  { id: 'troubleshooting', title: 'Troubleshooting' },
  { id: 'use-cases', title: 'Use cases' },
  { id: 'conclusion', title: 'Conclusion' },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];
const sectionTitle = (id: SectionId) => SECTIONS.find((s) => s.id === id)!.title;

const AI_TOOLS: Array<[string, string, string]> = [
  ['ChatGPT', '#10a37f', 'https://chat.openai.com/?q='],
  ['Perplexity', '#20b8cd', 'https://www.perplexity.ai/search?q='],
  ['Grok', '#e7e7ea', 'https://grok.com/?q='],
  ['Claude', '#d97757', 'https://claude.ai/new?q='],
];
const SHARE_MENU: Array<[string, IconName, string]> = [
  ['copy', 'link', 'Copy link'],
  ['LinkedIn', 'linkedin', 'LinkedIn'],
  ['X', 'xlogo', 'X (Twitter)'],
  ['Facebook', 'facebook', 'Facebook'],
  ['Reddit', 'reddit', 'Reddit'],
];
const RELATED_IDS = ['http-vs-socks5', 'ai-web-scraping-python', 'rotating-vs-sticky'];
const PROMO_ART = { id: 'promo-free', categories: ['proxies' as const], icon: 'globe' as const };

/** <h2> with its "#" anchor, as the original adds them. */
function SectionHeading({ id }: { id: SectionId }) {
  return (
    <h2 id={id}>
      {sectionTitle(id)}
      <Link className="hash" to={`#${id}`} aria-label="Link to section">
        #
      </Link>
    </h2>
  );
}

function CodeBlock({ file, lang, children }: { file: string; lang: string; children: ReactNode }) {
  const { copy } = useToast();
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <div className="code">
      <div className="bar">
        <span className="dots3">
          <i />
          <i />
          <i />
        </span>
        <span className="lang">{file}</span>
        <span>{lang}</span>
        <button
          onClick={() => {
            copy(preRef.current?.innerText ?? '');
            setCopied(true);
          }}
        >
          <Icon name={copied ? 'check' : 'copy'} className="xs" />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre ref={preRef}>{children}</pre>
    </div>
  );
}

/** Fixed reading-progress bar + TOC scrollspy, both driven by one scroll listener. */
function useReadingProgress(proseRef: RefObject<HTMLElement>) {
  const [state, setState] = useState({ cur: SECTIONS[0].id as SectionId, pct: 0, prog: 0 });
  useEffect(() => {
    const spy = () => {
      const y = window.scrollY + 140;
      let cur: SectionId = SECTIONS[0].id;
      SECTIONS.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= y) cur = s.id;
      });
      const p = proseRef.current;
      let pct = 0;
      if (p) {
        const h = p.offsetHeight - window.innerHeight * 0.6;
        pct = Math.max(0, Math.min(1, (window.scrollY - p.offsetTop + 200) / h));
      }
      const doc = document.documentElement;
      const prog = (window.scrollY / (doc.scrollHeight - window.innerHeight)) * 100;
      setState({ cur, pct, prog });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
    return () => window.removeEventListener('scroll', spy);
  }, [proseRef]);
  return state;
}

export default function ArticlePage() {
  const art: Article = FEATURED_ARTICLE;
  const au = AUTHORS[art.author];
  useDocumentTitle(`${art.title} · Geonix Blog`);
  const { toast, copy } = useToast();
  const location = useLocation();
  const proseRef = useRef<HTMLDivElement>(null);
  const shareBtnRef = useRef<HTMLButtonElement>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const { cur, pct, prog } = useReadingProgress(proseRef);

  // In-page anchors (TOC, "#" links): scroll to the section named in the router hash.
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) el.scrollIntoView();
  }, [location.hash, location.key]);

  // Close the share menu on any outside click.
  useEffect(() => {
    if (!shareOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!shareBtnRef.current?.contains(e.target as Node)) setShareOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [shareOpen]);

  const share = (n: string) => {
    if (n === 'copy') copy(window.location.href, 'Link copied');
    else toast('Opening ' + n + '…');
    setShareOpen(false);
  };

  const prompt = encodeURIComponent('Summarize this article in 5 bullet points: ' + window.location.href);
  const aiLinks = AI_TOOLS.map(([n, c, u]) => (
    <a key={n} className="aib" href={u + prompt} target="_blank" rel="noopener">
      <i style={{ background: c }} />
      {n}
    </a>
  ));

  return (
    <div className="pg-article">
      <div className="progress" style={{ width: `${prog}%` }} />
      <SiteHeader active="article" />

      <main className="wrap">
        <nav className="crumbs" aria-label="Breadcrumbs">
          <SiteLink>Home</SiteLink>
          <Icon name="chevR" className="xs" />
          <Link to="/">Blog</Link>
          <Icon name="chevR" className="xs" />
          <Link to="/">Web scraping guides</Link>
          <Icon name="chevR" className="xs" />
          <b>Residential proxies for web scraping</b>
        </nav>

        <div className="layout">
          <aside className="rail">
            <nav className="card toc" aria-label="In this article">
              <h6>
                In this article <span>{`${Math.round(pct * 100)}%`}</span>
              </h6>
              <div>
                {SECTIONS.map((s) => (
                  <Link key={s.id} to={`#${s.id}`} className={cur === s.id ? 'on' : ''} data-t={s.id}>
                    {s.title}
                  </Link>
                ))}
              </div>
              <div className="tp">
                <i style={{ width: `${pct * 100}%` }} />
              </div>
            </nav>
            <div className="card promo glow-top">
              <div className="art">
                <Cover article={PROMO_ART} chips={false} frags={false} />
                <span className="pill acc">47M+ IPs</span>
              </div>
              <div className="tx">
                <h4>Don't miss your 10 free proxies</h4>
                <p>No credit card required. Access residential, mobile &amp; ISP proxies instantly.</p>
                <SiteLink className="btn btn-primary sm block">Sign up free</SiteLink>
              </div>
            </div>
          </aside>

          <article>
            <header className="ahead">
              <div className="row1">
                <Link to="/" className="pill acc">
                  Web scraping guides
                </Link>
                <span className="pill">Residential proxies</span>
                <span className="pill">Python</span>
              </div>
              <h1 className="h-display">How to Set Up Residential Proxies for Web Scraping in 2025</h1>
              <p className="lead">
                A complete guide to configuring residential proxies for web scraping — covering protocol selection,
                rotation strategies, and avoiding detection at scale, with hands-on Python examples.
              </p>
              <div className="byline">
                <Link className="au" to={`/authors#${art.author}`}>
                  <Avatar slug={art.author} />
                  <div>
                    <b>{au.name}</b>
                    <span>{au.role}</span>
                  </div>
                </Link>
                <div className="facts">
                  <span>
                    <Icon name="cal" className="sm" />
                    June 22, 2025
                  </span>
                  <span>
                    <Icon name="clock" className="sm" />9 min read
                  </span>
                  <span>
                    <Icon name="eye" className="sm" />
                    48.2K views
                  </span>
                </div>
                <div className="acts">
                  <button
                    ref={shareBtnRef}
                    className="btn btn-ghost sm"
                    aria-haspopup="true"
                    aria-expanded={shareOpen}
                    onClick={() => setShareOpen((o) => !o)}
                  >
                    <Icon name="share" className="sm" />
                    Share
                  </button>
                  <div className={cx('menu', shareOpen && 'on')} role="menu">
                    {SHARE_MENU.map(([n, ic, label]) => (
                      <button key={n} role="menuitem" onClick={() => share(n)}>
                        <Icon name={ic} className="sm" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="card ai">
                <span className="l">
                  <span className="ic">
                    <Icon name="spark" className="sm" />
                  </span>
                  Summarize with AI
                </span>
                <div className="bs">{aiLinks}</div>
              </div>
              <div className="hero-cover">
                <Cover article={art} big chips={false} />
              </div>
            </header>

            <div className="prose" ref={proseRef}>
              <p id="introduction">
                <strong>Residential proxies</strong> are the most reliable way to collect public web data at scale
                without being blocked. In this guide you'll learn how they work, how to connect them in Python, and
                which settings keep your success rate above 99%.
              </p>

              <SectionHeading id="what-are" />
              <p>
                Residential proxies route your requests through real IP addresses assigned to home internet users by
                ISPs. Unlike datacenter proxies, they carry genuine geolocation data and user-agent patterns, making them
                far harder for anti-bot systems to flag.
              </p>
              <p>
                Because each IP belongs to an actual device, websites see your scraper as an ordinary user browsing
                from, say, Chicago or Frankfurt — not as a server farm making thousands of simultaneous requests.
              </p>
              <div className="callout">
                <Icon name="bulb" />
                <div>
                  Residential proxies are the single most effective tool for scraping sites that deploy advanced
                  bot-detection solutions such as <strong>Cloudflare</strong>, <strong>Akamai Bot Manager</strong>, or{' '}
                  <strong>PerimeterX</strong>.
                </div>
              </div>

              <SectionHeading id="how-they-work" />
              <p>
                The proxy provider maintains a pool of real devices whose owners have opted in to share their
                connection. When you send a request through the proxy gateway, it exits from one of those real IPs,
                forwards the response back to you, and rotates to a fresh IP on each request or at a fixed interval.
              </p>
              <ul className="terms">
                <li>
                  <Icon name="server" className="sm" />
                  <div>
                    <strong>Gateway endpoint</strong> — a single <code>host:port</code> you connect to.
                  </div>
                </li>
                <li>
                  <Icon name="shield" className="sm" />
                  <div>
                    <strong>Authentication</strong> — username/password or IP whitelisting.
                  </div>
                </li>
                <li>
                  <Icon name="refresh" className="sm" />
                  <div>
                    <strong>Rotation</strong> — sticky sessions (same IP for N minutes) or rotating (new IP per
                    request).
                  </div>
                </li>
                <li>
                  <Icon name="globe" className="sm" />
                  <div>
                    <strong>Geo-targeting</strong> — restrict the exit node to a country, city, or ASN.
                  </div>
                </li>
              </ul>

              <div className="card ctaw glow-top">
                <span className="ic">
                  <Icon name="home" />
                </span>
                <div>
                  <h4>Residential proxies — from $2.5/GB</h4>
                  <p>Access 47M+ real IPs in 220+ locations. No credit card required to start.</p>
                </div>
                <SiteLink className="btn btn-primary sm">Try for free</SiteLink>
              </div>

              <SectionHeading id="compare" />
              <p>
                Residential proxies aren't the only option. Here is how they compare with ISP, datacenter and mobile
                proxies on the things that matter for scraping.
              </p>
              <ProxyCompareTable />

              <SectionHeading id="setup" />
              <h3>
                <span className="num">1</span>Get your credentials
              </h3>
              <p>
                After signing up, navigate to <strong>Dashboard › Proxies › Residential</strong>. Copy your gateway
                host, port, username, and password. For rotating proxies the host is usually{' '}
                <code>gate.geonix.io:7000</code>.
              </p>
              <h3>
                <span className="num">2</span>Configure Python requests
              </h3>
              <CodeBlock file="scraper.py" lang="Python">
                <span className="tk">import</span>
                {' requests\n\nproxies = {\n    '}
                <span className="ts">"http"</span>
                {':  '}
                <span className="ts">"http://user:pass@gate.geonix.io:7000"</span>
                {',\n    '}
                <span className="ts">"https"</span>
                {': '}
                <span className="ts">"http://user:pass@gate.geonix.io:7000"</span>
                {',\n}\n\nresp = requests.'}
                <span className="tf">get</span>
                {'('}
                <span className="ts">"https://httpbin.org/ip"</span>
                {', proxies=proxies, timeout='}
                <span className="tn">15</span>
                {')\n'}
                <span className="tf">print</span>
                {'(resp.'}
                <span className="tf">json</span>
                {'())  '}
                <span className="tc"># {"{'origin': '185.220.101.x'}"}</span>
              </CodeBlock>
              <h3>
                <span className="num">3</span>Enable sticky sessions
              </h3>
              <CodeBlock file="sticky.py" lang="Python">
                <span className="tc"># Sticky session for 10 minutes</span>
                {'\nusername = '}
                <span className="ts">"user_session-abc123_ttl-600"</span>
                {'\nproxies = {'}
                <span className="ts">"https"</span>
                {': '}
                <span className="tk">f</span>
                <span className="ts">{'"http://{username}:pass@gate.geonix.io:7000"'}</span>
                {'}'}
              </CodeBlock>
              <div className="callout warn">
                <Icon name="alert" />
                <div>
                  Keep sticky sessions short for e-commerce targets — <strong>3–5 minutes</strong> is usually the sweet
                  spot. Longer sessions get flagged; shorter ones break checkout and pagination flows.
                </div>
              </div>

              <div className="card ctaw glow-top">
                <span className="ic">
                  <Icon name="server" />
                </span>
                <div>
                  <h4>ISP proxies — ultra-fast &amp; undetectable</h4>
                  <p>Static residential IPs with datacenter speed. Perfect for high-frequency requests.</p>
                </div>
                <SiteLink className="btn btn-ghost sm">
                  Learn more <Icon name="arrowR" className="sm" />
                </SiteLink>
              </div>

              <SectionHeading id="best-practices" />
              <ul className="checks">
                <Check>
                  <strong>Respect rate limits</strong> — even with rotating IPs, hammering a target triggers
                  pattern-based detection.
                </Check>
                <Check>
                  <strong>Randomise delays</strong> — add a <code>random.uniform(1, 4)</code> sleep between requests.
                </Check>
                <Check>
                  <strong>Rotate User-Agents</strong> — pair proxy rotation with realistic browser UA strings.
                </Check>
                <Check>
                  <strong>Monitor success rates</strong> — if you see &gt;5% 403s, slow down or switch geo pool.
                </Check>
                <Check>
                  <strong>Use HTTPS everywhere</strong> — never send credentials over plain HTTP.
                </Check>
              </ul>

              <RotationTable />

              <SectionHeading id="troubleshooting" />
              <p>
                Most scraping errors fall into a handful of HTTP status codes. Use this table to match the response you
                get with the fix.
              </p>
              <StatusTable />

              <SectionHeading id="use-cases" />
              <div className="uses">
                <UseCase icon="tag">Price intelligence across e-commerce platforms (Amazon, eBay, Shopify)</UseCase>
                <UseCase icon="search">SERP rank tracking in specific cities or countries</UseCase>
                <UseCase icon="shield">Ad verification — confirming your ads appear correctly for real audiences</UseCase>
                <UseCase icon="users">Social media data collection (requires sticky sessions)</UseCase>
                <UseCase icon="globe">Geo-restricted content access for localisation testing</UseCase>
                <UseCase icon="spark">Fresh training data for AI models and agents</UseCase>
              </div>

              <SectionHeading id="conclusion" />
              <p>
                Residential proxies are the gold standard for scraping in 2025. Combined with sensible rotation
                strategies and realistic request patterns, they let you collect data at scale without triggering modern
                bot-detection systems. Set up your Geonix residential proxy pool, start with sticky sessions for complex
                flows, and monitor your success rate to fine-tune from there.
              </p>
            </div>

            <div className="card aubox glow-top">
              <Avatar slug={art.author} size="xl" />
              <div>
                <div
                  className="dim"
                  style={{ fontSize: 12.5, textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}
                >
                  Written by
                </div>
                <h4>{au.name}</h4>
                <div className="role">{`${au.role} · ${au.articles} articles · ${au.views} views`}</div>
                <p>
                  Anna is an SEO Content Lead at Geonix with 6+ years of experience in proxy technology and web data
                  collection. She has written extensively about web scraping, data privacy, and residential proxy
                  infrastructure.
                </p>
                <div className="row2">
                  <SiteLink className="btn btn-ghost xs">
                    <Icon name="linkedin" className="xs" />
                    LinkedIn
                  </SiteLink>
                  <SiteLink className="btn btn-ghost xs">
                    <Icon name="xlogo" className="xs" />
                    {au.x}
                  </SiteLink>
                  <Link to={`/?author=${art.author}`} className="lnk" style={{ marginLeft: 'auto' }}>
                    View all posts <Icon name="arrowR" className="sm" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>

        <section className="related">
          <div className="sech">
            <h2>Related articles</h2>
            <Link to="/" className="lnk">
              All articles <Icon name="arrowR" className="sm" />
            </Link>
          </div>
          <div className="rgrid">
            {RELATED_IDS.map((id) => getArticle(id))
              .filter((a): a is Article => !!a)
              .map((a) => (
                <ArticleCard key={a.id} article={a} variant="related" />
              ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Check({ children }: { children: ReactNode }) {
  return (
    <li>
      <span className="ck">
        <Icon name="check" className="xs" />
      </span>
      <div>{children}</div>
    </li>
  );
}

function UseCase({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <div className="use">
      <span className="ic">
        <Icon name={icon} className="sm" />
      </span>
      {children}
    </div>
  );
}
