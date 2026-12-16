import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { Icon, type IconName } from './Icon';

/**
 * Article-body tables (styles live in styles/article.css under `.pg-article .tbwrap` / `.t`).
 *
 * `TableFrame` is the reusable shell: caption + scroll arrows, a horizontally scrollable
 * box with a sticky first column, and a branded scrollbar (shown only when the table overflows). The three demo tables
 * below are plain data, so a CMS renderer can map its own tables onto TableFrame.
 */
/** Horizontal-scroll state for one table: drives the arrows, the branded scrollbar and the edge fade/shadow. */
function useTableScroll() {
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ ovf: false, left: false, right: false, thumbW: 40, thumbX: 0 });

  const update = useCallback(() => {
    const x = box.current;
    const b = bar.current;
    if (!x) return;
    const max = x.scrollWidth - x.clientWidth;
    if (max <= 1) {
      setS((p) => (p.ovf ? { ...p, ovf: false, left: false, right: false } : p));
      return;
    }
    const tw = b?.clientWidth ?? x.clientWidth;
    const thumbW = Math.max(40, (tw * x.clientWidth) / x.scrollWidth);
    setS({
      ovf: true,
      left: x.scrollLeft > 1,
      right: x.scrollLeft < max - 1,
      thumbW,
      thumbX: ((tw - thumbW) * x.scrollLeft) / max,
    });
  }, []);

  useEffect(() => {
    const x = box.current;
    if (!x) return;
    update();
    x.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(x);
    if (!ro) window.addEventListener('resize', update);
    return () => {
      x.removeEventListener('scroll', update);
      ro?.disconnect();
      if (!ro) window.removeEventListener('resize', update);
    };
  }, [update]);

  // Re-measure once the bar is mounted (it only renders when the table overflows).
  useEffect(() => {
    if (s.ovf) update();
  }, [s.ovf, update]);

  const page = (dir: 1 | -1) => box.current?.scrollBy({ left: dir * box.current.clientWidth * 0.7, behavior: 'smooth' });

  const drag = useRef<{ x: number; s: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const room = () => Math.max(1, (bar.current?.clientWidth ?? 1) - s.thumbW);
  const max = () => (box.current ? box.current.scrollWidth - box.current.clientWidth : 0);

  const thumbProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      drag.current = { x: e.clientX, s: box.current?.scrollLeft ?? 0 };
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (!drag.current || !box.current) return;
      box.current.scrollLeft = drag.current.s + ((e.clientX - drag.current.x) * max()) / room();
    },
    onPointerUp: () => {
      drag.current = null;
      setDragging(false);
    },
    onPointerCancel: () => {
      drag.current = null;
      setDragging(false);
    },
  };
  const trackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || !box.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const left = ((e.clientX - r.left - s.thumbW / 2) * max()) / room();
    box.current.scrollTo({ left: Math.min(max(), Math.max(0, left)), behavior: 'smooth' });
  };

  return { box, bar, s, page, thumbProps, trackDown, dragging };
}

export function TableFrame({
  title,
  subtitle,
  note,
  children,
}: {
  title: string;
  subtitle?: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  const { box, bar, s, page, thumbProps, trackDown, dragging } = useTableScroll();
  return (
    <div className={cx('tbwrap', s.ovf && 'ovf', s.left && 'can-l', s.right && 'can-r')}>
      <div className="tbcap">
        <div>
          <b>{title}</b>
          {subtitle && <span>{subtitle}</span>}
        </div>
        <span className="tbnav">
          <button type="button" className="chl" aria-label="Scroll table left" disabled={!s.left} onClick={() => page(-1)}>
            <Icon name="chevR" className="sm" />
          </button>
          <button type="button" aria-label="Scroll table right" disabled={!s.right} onClick={() => page(1)}>
            <Icon name="chevR" className="sm" />
          </button>
        </span>
      </div>
      <div className="tbview">
        <div className="tbx" ref={box} tabIndex={0} aria-label="Scrollable table">
          {children}
        </div>
      </div>
      <div className={cx('tbbar', dragging && 'drag')} ref={bar} onPointerDown={trackDown}>
        <i style={{ width: s.thumbW, transform: `translateX(${s.thumbX}px)` }} {...thumbProps} />
      </div>
      {note && (
        <p className="tbnote">
          <Icon name="info" />
          {note}
        </p>
      )}
    </div>
  );
}

/* ---------- small cells ---------- */

type LevelColor = 'g' | 'a' | 'r' | 'v';

/** 4-segment level meter + label. */
function Level({ n, color, label }: { n: number; color: LevelColor; label: string }) {
  return (
    <>
      <span className={cx('lvl', color)}>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={i < n ? 'on' : undefined} />
        ))}
      </span>
      {label}
    </>
  );
}

function Yes({ children }: { children: ReactNode }) {
  return (
    <span className="yes">
      <Icon name="check" />
      {children}
    </span>
  );
}

function No({ children }: { children: ReactNode }) {
  return (
    <span className="no">
      <Icon name="x" />
      {children}
    </span>
  );
}

/* ---------- 1. Proxy types comparison ---------- */

const PROXY_TYPES: { name: string; icon: IconName; featured?: boolean }[] = [
  { name: 'Residential', icon: 'home', featured: true },
  { name: 'ISP', icon: 'server' },
  { name: 'Datacenter', icon: 'cpu' },
  { name: 'Mobile', icon: 'phone' },
];

type CmpRow = { label: string; level?: boolean; cells: ReactNode[] };

const CMP_ROWS: CmpRow[] = [
  { label: 'IP source', cells: ['Real home devices', 'Static IPs of real ISPs', 'Cloud servers', '4G / 5G carriers'] },
  {
    label: 'Block resistance',
    level: true,
    cells: [
      <Level n={4} color="g" label="Very high" />,
      <Level n={3} color="g" label="High" />,
      <Level n={1} color="r" label="Low" />,
      <Level n={4} color="g" label="Very high" />,
    ],
  },
  {
    label: 'Speed',
    level: true,
    cells: [
      <Level n={2} color="v" label="Medium" />,
      <Level n={4} color="v" label="Fast" />,
      <Level n={4} color="v" label="Fastest" />,
      <Level n={2} color="v" label="Medium" />,
    ],
  },
  {
    label: 'IP rotation',
    cells: [<Yes>Per request or sticky</Yes>, <No>Static</No>, <No>Static</No>, <Yes>Timer or by link</Yes>],
  },
  {
    label: 'City & ASN targeting',
    cells: [<Yes>220+ locations</Yes>, <Yes>By country</Yes>, <No>Data center only</No>, <Yes>By carrier</Yes>],
  },
  {
    label: 'Pricing',
    cells: ['from $2.5/GB', 'from $1.20/IP', 'from $0.70/IP', 'from $35/port'].map((p) => (
      <span className="price">{p}</span>
    )),
  },
  {
    label: 'Best for',
    cells: ['Protected sites at scale', 'Accounts, long sessions', 'Bulk jobs on open sites', 'Social media, ads'],
  },
];

export function ProxyCompareTable() {
  return (
    <TableFrame title="Proxy types compared" subtitle="Based on Geonix network data, Q2 2025">
      <table className="t cmp">
        <thead>
          <tr>
            <th>Criteria</th>
            {PROXY_TYPES.map((p) => (
              <th key={p.name} className={p.featured ? 'f' : undefined}>
                <div className="ph">
                  <span className="ic">
                    <Icon name={p.icon} />
                  </span>
                  {p.name}
                </div>
                {p.featured && <span className="rec">Recommended</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CMP_ROWS.map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              {r.cells.map((c, i) => (
                <td key={i} className={cx(PROXY_TYPES[i].featured && 'f', r.level && 'lvt') || undefined}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
}

/* ---------- 2. Rotation reference ---------- */

const ROTATION: { target: string; sub: string; rotation: string; ttl?: string; conc: string; why: string }[] = [
  { target: 'E-commerce', sub: 'Amazon, eBay, Shopify', rotation: 'sticky', ttl: '3–5 min', conc: '20–50', why: 'Keeps cart and pagination on one IP' },
  { target: 'Search engines', sub: 'Google, Bing SERP', rotation: 'per request', conc: '50–200', why: 'Each query looks like a new visitor' },
  { target: 'Social media', sub: 'Instagram, TikTok, X', rotation: 'sticky', ttl: '10–30 min', conc: '5–10', why: 'One stable IP per account' },
  { target: 'Travel & booking', sub: 'Booking, airlines', rotation: 'sticky', ttl: '5–10 min', conc: '10–30', why: 'Search sessions expire on IP change' },
  { target: 'News & public data', sub: 'Media, gov portals', rotation: 'per request', conc: '100+', why: 'Lowest block rate, maximise throughput' },
];

export function RotationTable() {
  return (
    <TableFrame
      title="Recommended rotation by target"
      subtitle="Starting points — tune them against your own success rate"
      note="Concurrency is per gateway port. Raise it step by step while your success rate stays above 95%."
    >
      <table className="t ref striped">
        <thead>
          <tr>
            <th>Target</th>
            <th>Rotation</th>
            <th>Sticky TTL</th>
            <th>Concurrency</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>
          {ROTATION.map((r) => (
            <tr key={r.target}>
              <td>
                {r.target}
                <span className="sub">{r.sub}</span>
              </td>
              <td>
                <span className="mp">{r.rotation}</span>
              </td>
              <td>{r.ttl ? <span className="mp">{r.ttl}</span> : <span className="mp dim">—</span>}</td>
              <td>
                <span className="mp">{r.conc}</span>
              </td>
              <td>{r.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
}

/* ---------- 3. Status codes ---------- */

type Tone = 'ok' | 'err' | 'warn' | 'mute';

const STATUSES: { code: string; tone: Tone; means: string; fix: ReactNode }[] = [
  { code: '200 OK', tone: 'ok', means: 'The request went through', fix: 'Nothing — keep your current settings' },
  { code: '403 Forbidden', tone: 'err', means: 'The target blocked the IP or your fingerprint', fix: 'Rotate the IP, switch geo pool and check request headers' },
  {
    code: '407 Auth',
    tone: 'warn',
    means: 'Wrong credentials or IP not whitelisted',
    fix: (
      <>
        Check <code>user:pass</code> or add your server IP to the whitelist
      </>
    ),
  },
  { code: '429 Too Many', tone: 'warn', means: "You hit the target's rate limit", fix: 'Add random delays and lower concurrency' },
  {
    code: '502 / 503',
    tone: 'err',
    means: 'The target or upstream is overloaded',
    fix: (
      <>
        Retry with backoff: <code>2s, 4s, 8s</code>
      </>
    ),
  },
  { code: 'Timeout', tone: 'mute', means: 'A slow exit node or heavy page', fix: 'Set a 15–30 s timeout and retry on a new IP' },
];

export function StatusTable() {
  return (
    <TableFrame title="Common responses and how to fix them" subtitle="Seen through the Geonix gateway">
      <table className="t status">
        <thead>
          <tr>
            <th>Response</th>
            <th>What it means</th>
            <th>What to do</th>
          </tr>
        </thead>
        <tbody>
          {STATUSES.map((s) => (
            <tr key={s.code}>
              <td>
                <span className={cx('stc', s.tone)}>{s.code}</span>
              </td>
              <td>{s.means}</td>
              <td>{s.fix}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
}
