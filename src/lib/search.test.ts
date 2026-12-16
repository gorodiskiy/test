// Run with `bun test` (Bun maps the vitest API), or `npx vitest run` after adding vitest.
import { describe, expect, it } from 'vitest';
import { ARTICLES } from '../data/articles';
import { boldCompletion, highlight, lev, norm, searchEngine, tokens, wordMatch } from './search';

const rank = (q: string) =>
  ARTICLES.map((a) => ({ id: a.id, s: searchEngine.score(a, tokens(q)) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .map((x) => x.id);

describe('tokens / norm', () => {
  it('lower-cases, strips punctuation, keeps . + # -', () => {
    expect(norm('  Rotating, Proxies!! (C#) ')).toBe('rotating proxies c#');
    expect(tokens('HTTP vs SOCKS5')).toEqual(['http', 'vs', 'socks5']);
    expect(tokens('   ')).toEqual([]);
  });
});

describe('lev / wordMatch', () => {
  it('computes edit distance and bails out on big length gaps', () => {
    expect(lev('rotatng', 'rotating')).toBe(1);
    expect(lev('abc', 'abcdef')).toBe(9);
  });
  it('allows one typo against the same-length prefix, for 4+ char tokens only', () => {
    expect(wordMatch('rotating', 'rotat')).toBe(true);
    expect(wordMatch('rotating', 'rotatimg')).toBe(true); // substitution
    expect(wordMatch('rotating', 'rotatng')).toBe(false); // dropped letter shifts the prefix
    expect(wordMatch('proxy', 'prx')).toBe(false);
  });
});

describe('score', () => {
  it('ranks title matches first', () => {
    expect(rank('playwright')[0]).toBe('playwright-proxies');
  });
  it('tolerates typos', () => {
    expect(rank('rotatimg')).toContain('rotating-vs-sticky');
  });
  it('matches author names and categories', () => {
    expect(rank('kevin').length).toBe(ARTICLES.filter((a) => a.author === 'kevin-lysenko').length);
    expect(rank('security')).toContain('http-vs-socks5');
  });
  it('requires every token to match', () => {
    expect(rank('playwright zzqqx')).toEqual([]);
  });
});

describe('complete / didYouMean', () => {
  it('completes from the phrase list (prefix first, max 5)', () => {
    expect(searchEngine.complete('resid')).toEqual([
      'residential proxies',
      'residential proxies for web scraping',
      'residential vs datacenter proxies',
    ]);
    expect(searchEngine.complete('proxy').length).toBeLessThanOrEqual(5);
    expect(searchEngine.complete('')).toEqual([]);
  });
  it('suggests a spelling fix only when something changed', () => {
    expect(searchEngine.didYouMean('scrapng')).toBe('scraping');
    expect(searchEngine.didYouMean('proxies')).toBe('');
  });
});

describe('highlight / boldCompletion', () => {
  it('marks matched word prefixes', () => {
    expect(highlight('Rotating vs Sticky Sessions', ['rot', 'sti'])).toEqual([
      { text: 'Rot', hit: true },
      { text: 'ating vs ', hit: false },
      { text: 'Sti', hit: true },
      { text: 'cky Sessions', hit: false },
    ]);
  });
  it('bolds the completed part of a phrase', () => {
    expect(boldCompletion('sticky sessions', 'stic')).toEqual([
      { text: 'stic', hit: false },
      { text: 'ky sessions', hit: true },
    ]);
    const mid = boldCompletion('rotating vs sticky sessions', 'sticky');
    expect(mid.filter((s) => !s.hit).map((s) => s.text).join('')).toBe('  sticky ');
  });
});
