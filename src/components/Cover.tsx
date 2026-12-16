import { useId } from 'react';
import { CATEGORIES, type CategorySlug } from '../data/categories';
import type { IconName } from '../lib/icons';
import { cx } from '../lib/cx';
import { Icon } from './Icon';

/** Anything with an id + categories + icon can get a cover (articles, promo art, ...). */
export interface CoverSubject {
  id: string;
  categories: CategorySlug[];
  icon: IconName;
  fragments?: string[];
}

interface CoverProps {
  article: CoverSubject;
  /** Category pills top-left (default true). */
  chips?: boolean;
  /** Floating mono code fragments (default true). */
  frags?: boolean;
  /** Big covers show up to 3 fragments instead of 2. */
  big?: boolean;
  className?: string;
}

const CX = 200;
const CY = 118;
const RINGS = [46, 78, 112, 150, 192];
const FRAG_POS: Array<[string, string]> = [
  ['left:7%', 'bottom:12%'],
  ['right:7%', 'top:14%'],
  ['right:9%', 'bottom:14%'],
];

type Dot = { x: string; y: string; kind: 'big' | 'ring' | 'dot' };

/** Deterministic orbit dots — same seeding/PRNG as GB.cover(), so a given id always draws the same art. */
export function orbitDots(id: string): Dot[] {
  let s = 0;
  for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const r = () => {
    s = (s * 16807 + 7) % 2147483647;
    return (s % 1000) / 1000;
  };
  const dots: Dot[] = [];
  for (let i = 0; i < 7; i++) {
    const R = RINGS[Math.floor(r() * 4) + (i < 2 ? 0 : 1)] || RINGS[2];
    const ang = r() * Math.PI * 2;
    const x = CX + Math.cos(ang) * R;
    const y = CY + Math.sin(ang) * R;
    dots.push({ x: x.toFixed(1), y: y.toFixed(1), kind: i < 3 ? 'big' : i % 2 ? 'ring' : 'dot' });
  }
  return dots;
}

const toStyle = (decl: string) => {
  const [k, v] = decl.split(':');
  return { [k]: v } as Record<string, string>;
};

/** Brand "orbit" illustration used for every article cover. */
export function Cover({ article, chips = true, frags = true, big = false, className }: CoverProps) {
  const uid = 'o' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const primary = article.categories[0];
  return (
    <div className={cx('cover', className)}>
      <svg className="orb" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}b`} cx="50%" cy="0%" r="60%">
            <stop offset="0" stopColor="#9aa0ff" stopOpacity=".55" />
            <stop offset=".5" stopColor="#6b70f0" stopOpacity=".12" />
            <stop offset="1" stopColor="#6b70f0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}d`}>
            <stop offset="0" stopColor="#c7caff" />
            <stop offset=".35" stopColor="#8a90ff" stopOpacity=".8" />
            <stop offset="1" stopColor="#8a90ff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}l`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx={CX} cy={CY - 70} rx="170" ry="90" fill={`url(#${uid}b)`} />
        {RINGS.map((R, i) => (
          <circle
            key={R}
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={`rgba(150,156,255,${(0.24 - i * 0.04).toFixed(2)})`}
            strokeWidth="1"
            strokeDasharray={i % 2 ? '2 5' : undefined}
          />
        ))}
        {orbitDots(article.id).map((d, i) =>
          d.kind === 'big' ? (
            <g key={i}>
              <circle cx={d.x} cy={d.y} r="9" fill={`url(#${uid}d)`} opacity=".7" />
              <circle cx={d.x} cy={d.y} r="2.6" fill="#e3e5ff" />
            </g>
          ) : d.kind === 'ring' ? (
            <circle key={i} cx={d.x} cy={d.y} r="3.2" fill="none" stroke="rgba(170,175,255,.6)" />
          ) : (
            <circle key={i} cx={d.x} cy={d.y} r="1.8" fill="#9aa0ff" opacity=".8" />
          ),
        )}
        <rect x={CX - 60} y="0" width="120" height="1.2" fill={`url(#${uid}l)`} opacity=".5" />
      </svg>
      {chips && (
        <div className="chips">
          {article.categories.slice(0, 2).map((k) => (
            <span key={k} className={cx('pill', k === primary && 'acc')}>
              {CATEGORIES[k].label}
            </span>
          ))}
        </div>
      )}
      {frags &&
        article.fragments?.slice(0, big ? 3 : 2).map((f, i) => (
          <span key={i} className="frag" style={{ ...toStyle(FRAG_POS[i][0]), ...toStyle(FRAG_POS[i][1]) }}>
            {f}
          </span>
        ))}
      <span className="tile">
        <Icon name={article.icon} />
      </span>
    </div>
  );
}
