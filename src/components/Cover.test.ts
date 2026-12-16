import { describe, expect, it } from 'vitest';
import { orbitDots } from './Cover';

// Reference values produced by the original GB.cover() in blog/_src/blog.js.
describe('orbitDots', () => {
  it('uses the same seeding as the static site', () => {
    expect(orbitDots('residential-proxies-web-scraping').map((d) => [d.x, d.y, d.kind])).toEqual([
      ['305.1', '156.6', 'big'],
      ['311.5', '128.5', 'big'],
      ['54.7', '155.3', 'big'],
      ['134.7', '160.6', 'ring'],
      ['124.5', '247.6', 'dot'],
      ['162.1', '12.6', 'ring'],
      ['96.9', '161.8', 'dot'],
    ]);
    expect(orbitDots('promo-free')[0]).toEqual({ x: '122.5', y: '109.2', kind: 'big' });
  });
});
