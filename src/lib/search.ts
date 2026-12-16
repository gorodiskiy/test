/**
 * Blog search engine — a 1:1 port of the `SR` module from blog/index.html.
 * Pure functions only (no DOM), so everything here is unit-testable.
 *
 *  - tokens()      normalise + split a query
 *  - score()       relevance of an article for a token list (0 = no match);
 *                  title prefix 6, fuzzy title 4, category/author 3, excerpt 1,
 *                  typo tolerance = Levenshtein ≤ 1 on prefixes of 4+ chars
 *  - complete()    Google-style query completions from a phrase list
 *  - didYouMean()  spelling correction against the article vocabulary
 *  - highlight()   split text into segments with matched prefixes marked
 *  - boldCompletion() split a completion into typed / completed (bold) parts
 */
import { ARTICLES, type Article } from '../data/articles';
import { AUTHORS, type Author } from '../data/authors';
import { CATEGORIES, type Category } from '../data/categories';

export interface Segment {
  text: string;
  /** true = render emphasised (<mark> for highlight(), <b> for boldCompletion()). */
  hit: boolean;
}

export const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9.+#\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const tokens = (q: string) => norm(q).split(' ').filter(Boolean);

/** Levenshtein distance; returns 9 early when lengths differ by more than 2. */
export function lev(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Word matches a token by prefix, or (4+ char tokens) by a prefix with one typo. */
export const wordMatch = (word: string, t: string) =>
  word.startsWith(t) || (t.length >= 4 && word.length >= t.length && lev(word.slice(0, t.length), t) <= 1);

/** Phrase list used for completions. */
export const PHRASES = [
  'residential proxies', 'residential proxies for web scraping', 'residential vs datacenter proxies', 'rotating proxies',
  'rotating vs sticky sessions', 'sticky sessions', 'sticky session ttl', 'socks5 proxy', 'socks5 vs http', 'http proxy',
  'https proxy', 'isp proxy', 'isp proxies explained', 'mobile proxies', 'mobile proxies for social media', 'ipv6 proxies',
  'ipv6 proxy subnets', 'proxy in chrome', 'proxy setup in chrome', 'playwright proxy', 'playwright scraping',
  'python requests proxy', 'python web scraping', 'aiohttp proxy', 'web scraping api', 'web scraping tools',
  'web scraping with python', 'ai web scraping', 'llm agents with proxies', 'cloudflare bot detection', 'captcha solving',
  'rate limits', 'proxy rotation', 'geo-targeting', 'excel vba scraping', 'best web scraping tools 2025',
  'proxies for data scraping', 'price monitoring', 'serp tracking', 'ad verification',
];

export const TRENDING_SEARCHES = ['residential proxies', 'sticky sessions', 'web scraping api', 'ai web scraping'];
export const POPULAR_SEARCHES = ['residential proxies', 'sticky sessions', 'playwright', 'socks5'];

export interface SearchData {
  articles: Article[];
  categories: Record<string, Category>;
  authors: Record<string, Author>;
  phrases?: string[];
}

export interface SearchEngine {
  score(article: Article, toks: string[]): number;
  complete(q: string): string[];
  didYouMean(q: string): string;
}

export function createSearchEngine({ articles, categories, authors, phrases = PHRASES }: SearchData): SearchEngine {
  type Fields = { t: string[]; c: string[]; u: string[]; x: string[] };
  const cache = new Map<string, Fields>();
  const fields = (a: Article): Fields => {
    let f = cache.get(a.id);
    if (!f) {
      f = {
        t: norm(a.title).split(' '),
        c: norm(a.categories.map((k) => categories[k].label).join(' ')).split(' '),
        u: norm(authors[a.author].name).split(' '),
        x: norm(a.excerpt).split(' '),
      };
      cache.set(a.id, f);
    }
    return f;
  };

  function score(a: Article, toks: string[]): number {
    const f = fields(a);
    let s = 0;
    for (const t of toks) {
      let m = 0;
      if (f.t.some((w) => w.startsWith(t))) m = Math.max(m, 6);
      else if (f.t.some((w) => wordMatch(w, t))) m = Math.max(m, 4);
      if (f.c.some((w) => wordMatch(w, t))) m = Math.max(m, 3);
      if (f.u.some((w) => wordMatch(w, t))) m = Math.max(m, 3);
      if (f.x.some((w) => wordMatch(w, t))) m = Math.max(m, 1);
      if (!m) return 0;
      s += m;
    }
    return s + a.views / 1e6;
  }

  const vocab = [...new Set(articles.flatMap((a) => norm(a.title + ' ' + a.excerpt).split(' ')).filter((w) => w.length > 3))];

  function complete(q: string): string[] {
    const n = norm(q);
    if (!n) return [];
    const toks = n.split(' ');
    const last = toks[toks.length - 1];
    const pre = phrases.filter((p) => p.startsWith(n) && p !== n);
    const mid = phrases.filter((p) => !p.startsWith(n) && toks.every((t) => p.split(' ').some((w) => w.startsWith(t))));
    let out = [...pre, ...mid];
    if (!out.length && last.length >= 3) out = phrases.filter((p) => p.split(' ').some((w) => wordMatch(w, last)));
    return out.slice(0, 5);
  }

  function didYouMean(q: string): string {
    const toks = tokens(q);
    let changed = false;
    const fixed = toks.map((t) => {
      if (t.length < 4 || vocab.some((w) => w.startsWith(t))) return t;
      let best = t;
      let bd = 3;
      vocab.forEach((w) => {
        const d = lev(t, w.slice(0, Math.max(t.length, Math.min(w.length, t.length + 1))));
        if (d < bd) {
          bd = d;
          best = w;
        }
      });
      if (best !== t) changed = true;
      return best;
    });
    return changed ? fixed.join(' ') : '';
  }

  return { score, complete, didYouMean };
}

/** Engine over the bundled demo data. Build your own with createSearchEngine() when data comes from an API. */
export const searchEngine = createSearchEngine({ articles: ARTICLES, categories: CATEGORIES, authors: AUTHORS });

/** Mark the matched prefix of every word that starts with one of the tokens. */
export function highlight(text: string, toks: string[]): Segment[] {
  if (!toks.length) return [{ text, hit: false }];
  const out: Segment[] = [];
  const push = (t: string, hit: boolean) => {
    if (!t) return;
    const last = out[out.length - 1];
    if (last && last.hit === hit && !hit) last.text += t;
    else out.push({ text: t, hit });
  };
  const re = /[A-Za-z0-9.+#-]+/g;
  let pos = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const w = m[0];
    push(text.slice(pos, m.index), false);
    const lw = w.toLowerCase();
    const t = toks.find((tk) => lw.startsWith(tk));
    if (t) {
      push(w.slice(0, t.length), true);
      push(w.slice(t.length), false);
    } else push(w, false);
    pos = m.index + w.length;
  }
  push(text.slice(pos), false);
  return out;
}

/** Split a completion phrase into what the user typed (plain) and the completed part (bold). */
export function boldCompletion(phrase: string, typed: string): Segment[] {
  const n = norm(typed);
  if (phrase.startsWith(n))
    return [
      { text: phrase.slice(0, n.length), hit: false },
      { text: phrase.slice(n.length), hit: true },
    ];
  const toks = n.split(' ');
  const out: Segment[] = [];
  phrase.split(' ').forEach((w, i) => {
    if (i) out.push({ text: ' ', hit: false });
    const t = toks.find((tk) => w.startsWith(tk));
    if (t) {
      out.push({ text: w.slice(0, t.length), hit: false });
      out.push({ text: w.slice(t.length), hit: true });
    } else out.push({ text: w, hit: true });
  });
  return out;
}
