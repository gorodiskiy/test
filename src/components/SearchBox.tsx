import { Fragment, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ARTICLES, type Article } from '../data/articles';
import { AUTHORS, displayName, type Author } from '../data/authors';
import { CATEGORIES, CATEGORY_LIST, type Category, type CategorySlug } from '../data/categories';
import { cx } from '../lib/cx';
import {
  boldCompletion,
  highlight,
  norm,
  POPULAR_SEARCHES,
  searchEngine,
  tokens,
  TRENDING_SEARCHES,
  type Segment,
} from '../lib/search';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { useReveal, rv } from './Reveal';

type SugItem =
  | { type: 'q'; v: string }
  | { type: 'a'; v: string }
  | { type: 'c'; v: CategorySlug }
  | { type: 'u'; v: Author['slug'] };

interface SugModel {
  text: string;
  idle: boolean;
  toks: string[];
  comps: string[];
  arts: Article[];
  cats: Category[];
  aus: Author[];
  noResults: boolean;
  dym: string;
  /** Every selectable row/chip, in render order (index = data-ix). */
  items: SugItem[];
}

const POPULAR_CHIPS: Array<[string, string]> = [
  ['residential proxies', 'Residential proxies'],
  ['sticky sessions', 'Sticky sessions'],
  ['playwright', 'Playwright'],
  ['socks5', 'SOCKS5'],
];

/** Pure: what the dropdown shows for a given input value. */
export function buildSuggestions(text: string, recent: string[]): SugModel {
  const base = { text, toks: [], comps: [], arts: [], cats: [], aus: [], noResults: false, dym: '' };
  if (!text.trim()) {
    const items: SugItem[] = [...recent, ...TRENDING_SEARCHES].map((v) => ({ type: 'q', v }));
    return { ...base, idle: true, items };
  }
  const toks = tokens(text);
  const comps = searchEngine.complete(text);
  const arts = ARTICLES.map((a) => ({ a, s: searchEngine.score(a, toks) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .map((x) => x.a);
  const startsAll = (label: string) => toks.every((t) => norm(label).split(' ').some((w) => w.startsWith(t)));
  const cats = CATEGORY_LIST.filter((c) => startsAll(c.label)).slice(0, 3);
  const aus = Object.values(AUTHORS)
    .filter((a) => startsAll(a.name))
    .slice(0, 3);
  const noResults = !comps.length && !arts.length && !cats.length && !aus.length;
  const items: SugItem[] = [
    ...comps.map((v): SugItem => ({ type: 'q', v })),
    ...arts.slice(0, 4).map((a): SugItem => ({ type: 'a', v: a.id })),
    ...cats.map((c): SugItem => ({ type: 'c', v: c.slug })),
    ...aus.map((a): SugItem => ({ type: 'u', v: a.slug })),
    ...(noResults ? POPULAR_SEARCHES.map((v): SugItem => ({ type: 'q', v })) : []),
  ];
  return { text, idle: false, toks, comps, arts, cats, aus, noResults, dym: noResults ? searchEngine.didYouMean(text) : '', items };
}

/** Plain segments stay bare text nodes: page CSS styles every <span> inside `.tt`. */
const segs = (list: Segment[], Tag: 'b' | 'mark') =>
  list.map((s, i) => (s.hit ? <Tag key={i}>{s.text}</Tag> : <Fragment key={i}>{s.text}</Fragment>));

interface SearchBoxProps {
  /** Current input text (controlled by the page so "Reset filters" can clear it). */
  value: string;
  onValueChange: (v: string) => void;
  /** Commit a search (Enter / Search button / suggestion / popular chip). Receives the trimmed query. */
  onSearch: (q: string) => void;
  /** A category chip was picked from "Topics & authors". */
  onPickCategory: (slug: CategorySlug) => void;
  /** The clear (×) button was pressed. */
  onClear: () => void;
}

/** Hero search card with Google-style suggestions (combobox + listbox). */
export function SearchBox({ value, onValueChange, onSearch, onPickCategory, onClear }: SearchBoxProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [rootRef, shown] = useReveal<HTMLDivElement>();
  const inputRef = useRef<HTMLInputElement>(null);
  const sugRef = useRef<HTMLDivElement>(null);
  const debounce = useRef<number>();
  const valueRef = useRef(value);
  valueRef.current = value;

  const [recent, setRecent] = useState<string[]>(['rotating proxies', 'playwright proxy']);
  const [sugText, setSugText] = useState('');
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(-1);

  const model = useMemo(() => buildSuggestions(sugText, recent), [sugText, recent]);

  const build = (v: string = valueRef.current) => {
    setSugText(v);
    setAct(-1);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setAct(-1);
  };
  /**
   * In-dropdown actions (↗ fill, remove/clear recent, "Did you mean") rebuild the list and then close it,
   * exactly like the source page (there the rebuilt DOM detaches the click target, so its outside-click
   * handler closes the dropdown; typing or ↓ reopens it). To keep it open instead, call build() only.
   */
  const rebuildClosed = (v?: string) => {
    build(v);
    close();
  };
  const moveAct = (i: number, n: number) => {
    if (n) setAct((i + n) % n);
  };

  const runSearch = (v?: string) => {
    const q = (v ?? valueRef.current).trim();
    onValueChange(q);
    if (q) setRecent((r) => [q, ...r.filter((x) => x !== q)].slice(0, 5));
    close();
    inputRef.current?.blur();
    onSearch(q);
  };

  const pick = (it: SugItem | undefined) => {
    if (!it) return;
    if (it.type === 'q') runSearch(it.v);
    else if (it.type === 'a') {
      close();
      navigate(`/articles/${it.v}`);
    } else if (it.type === 'c') {
      onValueChange('');
      close();
      onPickCategory(it.v);
    } else {
      close();
      navigate(`/authors#${it.v}`);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        build();
        moveAct(0, buildSuggestions(value, recent).items.length);
      } else moveAct(act + 1, model.items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveAct(act - 1, model.items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (act >= 0) pick(model.items[act]);
      else runSearch();
    } else if (e.key === 'Escape') {
      close();
    } else if (e.key === 'Tab' && act >= 0 && model.items[act]?.type === 'q') {
      e.preventDefault();
      const v = model.items[act].v;
      onValueChange(v);
      build(v);
    }
  };

  // keep the keyboard-active option visible
  useEffect(() => {
    if (act < 0) return;
    sugRef.current?.querySelector(`[data-ix="${act}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [act]);

  // close on outside click, "/" focuses the field
  useEffect(() => {
    const onDocClick = (e: globalThis.MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      const tag = document.activeElement?.tagName ?? '';
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(tag)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('click', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(debounce.current);
    };
  }, [rootRef]);

  const fill = (e: MouseEvent, v: string) => {
    e.stopPropagation();
    const next = v + ' ';
    onValueChange(next);
    inputRef.current?.focus();
    rebuildClosed(next);
  };

  // ---- dropdown rendering (index order must match model.items) ----
  let ix = 0;
  const option = (it: SugItem, className: string, children: ReactNode) => {
    const i = ix++;
    return (
      <div
        key={`${i}-${it.type}-${it.v}`}
        className={cx(className, act === i && 'act')}
        data-ix={i}
        role="option"
        aria-selected={act === i}
        onClick={() => pick(it)}
      >
        {children}
      </div>
    );
  };
  const chip = (it: SugItem, children: ReactNode) => {
    const i = ix++;
    return (
      <span key={`${i}-${it.type}-${it.v}`} className={cx('schip', act === i && 'act')} data-ix={i} onClick={() => pick(it)}>
        {children}
      </span>
    );
  };

  let body: ReactNode;
  if (model.idle) {
    body = (
      <>
        {recent.length > 0 && (
          <>
            <div className="sh">
              Recent searches
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRecent([]);
                  rebuildClosed();
                }}
              >
                Clear
              </button>
            </div>
            {recent.map((r, i) =>
              option(
                { type: 'q', v: r },
                'sx',
                <>
                  <Icon name="clock" className="sm" />
                  <span className="qt">{r}</span>
                  <button
                    className="rm"
                    aria-label="Remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRecent((list) => list.filter((_, j) => j !== i));
                      rebuildClosed();
                    }}
                  >
                    <Icon name="x" className="xs" />
                  </button>
                </>,
              ),
            )}
          </>
        )}
        <div className="sh">Trending this week</div>
        {TRENDING_SEARCHES.map((r) =>
          option(
            { type: 'q', v: r },
            'sx',
            <>
              <Icon name="chart" className="sm" />
              <span className="qt">{r}</span>
              <span className="fill" title="Use this query" onClick={(e) => fill(e, r)}>
                <Icon name="arrowUR" className="sm" />
              </span>
            </>,
          ),
        )}
      </>
    );
  } else {
    const { text, toks, comps, arts, cats, aus } = model;
    body = (
      <>
        {comps.map((c) =>
          option(
            { type: 'q', v: c },
            'sx',
            <>
              <Icon name="search" className="sm" />
              <span className="qt">{segs(boldCompletion(c, text), 'b')}</span>
              <span className="fill" title="Use this query" onClick={(e) => fill(e, c)}>
                <Icon name="arrowUR" className="sm" />
              </span>
            </>,
          ),
        )}
        {arts.length > 0 && (
          <>
            <div className="sh">
              Articles
              <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>{`${arts.length} found`}</span>
            </div>
            {arts.slice(0, 4).map((a) =>
              option(
                { type: 'a', v: a.id },
                'sx art',
                <>
                  <span className="tile">
                    <Icon name={a.icon} className="sm" />
                  </span>
                  <span className="tt">
                    <b>{segs(highlight(a.title, toks), 'mark')}</b>
                    <span>{`${CATEGORIES[a.categories[0]].label} · ${displayName(AUTHORS[a.author])} · ${a.readMinutes} min read`}</span>
                  </span>
                  <Icon name="chevR" className="sm go2" />
                </>,
              ),
            )}
          </>
        )}
        {(cats.length > 0 || aus.length > 0) && (
          <>
            <div className="sh">Topics &amp; authors</div>
            <div className="schips">
              {cats.map((c) =>
                chip(
                  { type: 'c', v: c.slug },
                  <>
                    <Icon name={c.icon} className="xs" />
                    {c.label}
                  </>,
                ),
              )}
              {aus.map((a) =>
                chip(
                  { type: 'u', v: a.slug },
                  <>
                    <Avatar slug={a.slug} />
                    {a.name}
                  </>,
                ),
              )}
            </div>
          </>
        )}
        {model.noResults && (
          <>
            <div className="sempty">
              No results for <b>{`“${text}”`}</b>.
              {model.dym ? (
                <div className="dym">
                  Did you mean{' '}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onValueChange(model.dym);
                      rebuildClosed(model.dym);
                    }}
                  >
                    {model.dym}
                  </button>
                  ?
                </div>
              ) : (
                <div className="dym">Check the spelling or try a broader term.</div>
              )}
            </div>
            <div className="sh">Popular searches</div>
            <div className="schips">{POPULAR_SEARCHES.map((r) => chip({ type: 'q', v: r }, r))}</div>
          </>
        )}
        <div className="sfoot">
          <span>
            <span className="kbd">Enter</span>search
          </span>
          <span>
            <span className="kbd">Esc</span>close
          </span>
          {arts.length > 0 && (
            <button className="all" onClick={() => runSearch()}>
              {`See all ${arts.length} results`}
            </button>
          )}
        </div>
      </>
    );
  }

  return (
    <div ref={rootRef} className={cx('card glow-top hsearch', rv(shown))}>
      <div className="lbl">
        <span>Search 124 guides, tutorials and reviews</span>
        <span>
          <span className="kbd">/</span> to focus
        </span>
      </div>
      <div className="sw">
        <label className={cx('field', value && 'has')}>
          <Icon name="search" className="sm" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Try “rotating proxies” or “playwright”"
            aria-label="Search articles"
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            value={value}
            onChange={(e) => {
              onValueChange(e.target.value);
              window.clearTimeout(debounce.current);
              debounce.current = window.setTimeout(() => build(), 60);
            }}
            onFocus={() => build()}
            onKeyDown={onKeyDown}
          />
          <button
            type="button"
            className="clr"
            aria-label="Clear search"
            onClick={() => {
              onValueChange('');
              onClear();
              inputRef.current?.focus();
              build('');
            }}
          >
            <Icon name="x" className="sm" />
          </button>
          <button type="button" className="btn btn-primary go" onClick={() => runSearch()}>
            Search
          </button>
        </label>
        <div ref={sugRef} className={cx('sug', open && 'on')} id={listId} role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {body}
        </div>
      </div>
      <div className="pop">
        <span className="l">Popular:</span>
        {POPULAR_CHIPS.map(([q, label]) => (
          <button key={q} className="tchip" onClick={() => runSearch(q)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
