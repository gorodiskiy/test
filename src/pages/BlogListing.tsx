import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/listing.css';
import { ARTICLES, FEATURED_ARTICLE } from '../data/articles';
import { AUTHORS, AUTHOR_SLUGS, type AuthorSlug } from '../data/authors';
import { CATEGORIES, CATEGORY_LIST, type CategorySlug } from '../data/categories';
import { ArticleCard, articlePath } from '../components/ArticleCard';
import { Avatar } from '../components/Avatar';
import { CategoryTabs, type CategoryTab } from '../components/CategoryTabs';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import { SearchBox } from '../components/SearchBox';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { cx } from '../lib/cx';
import { fmtDate } from '../lib/format';
import { searchEngine, tokens } from '../lib/search';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const PER_PAGE = 9;
type Sort = 'new' | 'old' | 'pop';
const SORT_LABEL: Record<Sort, string> = { new: 'Newest', old: 'Oldest', pop: 'Popular' };
type CatKey = 'all' | CategorySlug;

/** Blog listing: hero search, featured post, category toolbar, paginated grid/list, authors strip. */
export default function BlogListing() {
  useDocumentTitle('Blog — Proxy & Web Scraping Guides · Geonix');
  const [params, setParams] = useSearchParams();
  const author = params.get('author') || '';

  const [cat, setCat] = useState<CatKey>('all');
  const [query, setQuery] = useState('');
  const [rankByRelevance, setRankByRelevance] = useState(false);
  const [sort, setSort] = useState<Sort>('new');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [input, setInput] = useState('');
  const tbarRef = useRef<HTMLDivElement>(null);
  // "scroll back up to the toolbar" requests, handled after the DOM update
  const [scrollReq, setScrollReq] = useState<{ n: number; mode: 'above' | 'into' }>({ n: 0, mode: 'above' });
  const requestScroll = (mode: 'above' | 'into') => setScrollReq((r) => ({ n: r.n + 1, mode }));

  // articles the toolbar counts are based on (featured post only appears while searching)
  const pool = useMemo(
    () => ARTICLES.filter((a) => (!a.featured || query.trim()) && (!author || a.author === author)),
    [query, author],
  );
  const tabs: CategoryTab[] = useMemo(
    () => [
      { key: 'all', label: 'All', icon: 'grid', count: pool.length },
      ...CATEGORY_LIST.map((c) => ({ key: c.slug, label: c.label, icon: c.icon, count: pool.filter((a) => a.categories.includes(c.slug)).length })),
    ],
    [pool],
  );
  const results = useMemo(() => {
    const toks = tokens(query);
    const list = pool.filter(
      (a) => (cat === 'all' || a.categories.includes(cat)) && (!toks.length || searchEngine.score(a, toks) > 0),
    );
    if (toks.length && sort === 'new' && rankByRelevance)
      return list.sort((x, y) => searchEngine.score(y, toks) - searchEngine.score(x, toks));
    return list.sort((x, y) =>
      sort === 'pop' ? y.views - x.views : sort === 'old' ? x.date.localeCompare(y.date) : y.date.localeCompare(x.date),
    );
  }, [pool, cat, query, sort, rankByRelevance]);

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const curPage = Math.min(page, pages);
  const items = results.slice((curPage - 1) * PER_PAGE, curPage * PER_PAGE);
  const au = author ? AUTHORS[author as AuthorSlug] : undefined;

  useEffect(() => {
    if (!scrollReq.n || !tbarRef.current) return;
    if (scrollReq.mode === 'into') {
      tbarRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const y = tbarRef.current.getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' });
  }, [scrollReq]);

  const selectCat = (k: string) => {
    setCat(k as CatKey);
    setPage(1);
    requestScroll('above');
  };
  const goPage = (p: number) => {
    setPage(p);
    requestScroll('above');
  };
  const clearAuthor = () => {
    setParams({}, { replace: true });
    requestScroll('above');
  };
  const resetFilters = () => {
    setCat('all');
    setQuery('');
    setRankByRelevance(false);
    setInput('');
    if (author) setParams({}, { replace: true });
    requestScroll('above');
  };

  const fa = AUTHORS[FEATURED_ARTICLE.author];
  // The source keeps the #rinfo/#grid/#pager containers and rebuilds their contents with innerHTML on every
  // change. Same here: containers persist, their children are remounted via a keyed Fragment. This matters for
  // browser scroll anchoring — a surviving card (or a recreated container) would make the page jump.
  const viewKey = [cat, query, rankByRelevance, sort, view, curPage, author].join('|');

  return (
    <div className="pg-listing">
      <SiteHeader active="blog" />
      <main>
        <section className="hero">
          <div className="bg dots fade" />
          <div className="wrap hero-g">
            <Reveal>
              <div className="eyebrow">Geonix Blog</div>
              <h1 className="h-display">
                Proxy &amp; web scraping <span className="lav">guides</span>
              </h1>
              <p className="lead">
                In-depth tutorials, comparisons, and best practices from our team of proxy experts. Stay ahead with
                actionable insights.
              </p>
              <div className="hstats">
                <div>
                  <b>124</b>articles
                </div>
                <div>
                  <b>6</b>authors
                </div>
                <div>
                  <b>2.4M</b>monthly readers
                </div>
              </div>
            </Reveal>
            <SearchBox
              value={input}
              onValueChange={setInput}
              onSearch={(q) => {
                setQuery(q);
                setRankByRelevance(!!q);
                setPage(1);
                window.setTimeout(() => tbarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
              }}
              onPickCategory={(slug) => {
                setQuery('');
                setCat(slug);
                setPage(1);
                requestScroll('into');
              }}
              onClear={() => {
                if (query) {
                  setQuery('');
                  setRankByRelevance(false);
                }
              }}
            />
          </div>
        </section>

        <section className="wrap">
          <Reveal as="article" className="card feat glow-top">
            <Link to={articlePath(FEATURED_ARTICLE)} aria-label={FEATURED_ARTICLE.title}>
              <Cover article={FEATURED_ARTICLE} big />
            </Link>
            <div className="body">
              <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="pill acc">
                  <Icon name="star" className="xs" />
                  Featured
                </span>
                {FEATURED_ARTICLE.categories.map((k) => (
                  <span key={k} className="pill">
                    {CATEGORIES[k].label}
                  </span>
                ))}
              </div>
              <h2>
                <Link to={articlePath(FEATURED_ARTICLE)}>{FEATURED_ARTICLE.title}</Link>
              </h2>
              <p>{FEATURED_ARTICLE.excerpt}</p>
              <div className="meta">
                <Link className="who" to={`/authors#${FEATURED_ARTICLE.author}`}>
                  <Avatar slug={FEATURED_ARTICLE.author} size="sm" />
                  {fa.name}
                </Link>
                <span className="sep" />
                {fmtDate(FEATURED_ARTICLE.date)}
                <span className="sep" />
                <Icon name="clock" className="xs" />
                {`${FEATURED_ARTICLE.readMinutes} min read`}
              </div>
              <div className="acts">
                <Link to={articlePath(FEATURED_ARTICLE)} className="btn btn-primary">
                  Read article <Icon name="arrowR" className="sm" />
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="tbar" ref={tbarRef}>
            <CategoryTabs tabs={tabs} active={cat} onSelect={selectCat} />
            <div className="tools">
              <label className="sel">
                <span>{SORT_LABEL[sort]}</span>
                <select value={sort} aria-label="Sort" onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="new">Newest</option>
                  <option value="old">Oldest</option>
                  <option value="pop">Popular</option>
                </select>
                <Icon name="chevD" className="cv" />
              </label>
              <div className="vt" role="group" aria-label="View">
                <button className={view === 'grid' ? 'on' : ''} aria-label="Grid view" onClick={() => setView('grid')}>
                  <Icon name="grid" className="sm" />
                </button>
                <button className={view === 'list' ? 'on' : ''} aria-label="List view" onClick={() => setView('list')}>
                  <Icon name="list" className="sm" />
                </button>
              </div>
            </div>
          </div>

          <div className="rinfo">
            <Fragment key={viewKey}>
              <span>
                Showing <b>{items.length}</b> of <b>{results.length}</b> {results.length === 1 ? 'article' : 'articles'}
                {query ? ` for “${query}”` : ''}
              </span>
              {au && (
                <span className="afilter">
                  <Avatar slug={au.slug} size="sm" />
                  {`By ${au.name}`}
                  <button aria-label="Clear author filter" onClick={clearAuthor}>
                    <Icon name="x" className="xs" />
                  </button>
                </span>
              )}
            </Fragment>
          </div>

          <div className={cx('grid', view === 'list' && 'list')}>
            <Fragment key={viewKey}>
              {items.length ? (
                items.map((a) => <ArticleCard key={a.id} article={a} />)
              ) : (
                <div className="card empty">
                  <div className="ei">
                    <Icon name="search" />
                  </div>
                  <h4>No articles found</h4>
                  <p>Try a different category or search term.</p>
                  <button className="btn btn-ghost sm" onClick={resetFilters}>
                    Reset filters
                  </button>
                </div>
              )}
            </Fragment>
          </div>

          <div className="pager">
            {pages > 1 && (
              <Fragment key={viewKey}>
                <button disabled={curPage === 1} onClick={() => goPage(curPage - 1)}>
                  <Icon name="chevL" className="sm" />
                  Prev
                </button>
                {Array.from({ length: pages }, (_, i) => (
                  <button key={i} className={curPage === i + 1 ? 'on' : ''} onClick={() => goPage(i + 1)}>
                    {i + 1}
                  </button>
                ))}
                <button disabled={curPage === pages} onClick={() => goPage(curPage + 1)}>
                  Next
                  <Icon name="chevR" className="sm" />
                </button>
              </Fragment>
            )}
          </div>

          <Reveal className="card astrip glow-top">
            <div className="stack">
              {AUTHOR_SLUGS.map((k) => (
                <Avatar key={k} slug={k} />
              ))}
            </div>
            <div>
              <h4>Written by practitioners</h4>
              <p>Proxy engineers, developer advocates and analysts who test what they write about.</p>
            </div>
            <Link to="/authors" className="btn btn-ghost sm">
              Meet the authors <Icon name="arrowR" className="sm" />
            </Link>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
