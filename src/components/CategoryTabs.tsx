import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { IconName } from '../lib/icons';
import { cx } from '../lib/cx';
import { Icon } from './Icon';

export interface CategoryTab {
  key: string;
  label: string;
  icon: IconName;
  count: number;
}

interface CategoryTabsProps {
  tabs: CategoryTab[];
  active: string;
  onSelect: (key: string) => void;
}

/**
 * Category row with "priority+" overflow: tabs that do not fit are folded into a
 * "More (N)" dropdown, measured from real rendered widths (re-measured on resize,
 * when counts/active tab change and once web fonts are ready). If the active tab is
 * folded, the More button takes its label + count. ≤820px the CSS turns the row into
 * a horizontal scroller with a fade mask and hides "More".
 */
export function CategoryTabs({ tabs, active, onSelect }: CategoryTabsProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(false);

  // Every change of this signature triggers a measuring pass (all tabs visible, bare "More").
  const sig = `${tabs.map((t) => `${t.key}:${t.count}`).join('|')}#${active}#${tick}`;
  const [fold, setFold] = useState<{ sig: string; hidden: string[] | null }>({ sig, hidden: null });
  if (fold.sig !== sig) {
    setFold({ sig, hidden: null });
    setOpen(false);
  }
  const measuring = fold.hidden === null;

  useLayoutEffect(() => {
    if (!measuring) return;
    const row = rowRef.current;
    const more = moreRef.current;
    if (!row || !more) return;
    const avail = row.clientWidth - more.offsetWidth - 8;
    let used = 0;
    const hidden: string[] = [];
    row.querySelectorAll<HTMLElement>(':scope > .cat').forEach((c, i) => {
      used += c.offsetWidth + 4;
      if (used > avail && i > 0) hidden.push(tabs[i].key);
    });
    setFold({ sig, hidden });
  }, [measuring, sig, tabs]);

  // re-measure on resize (debounced like the original) and after web fonts load
  useEffect(() => {
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => setTick((n) => n + 1), 120);
    };
    window.addEventListener('resize', onResize);
    let alive = true;
    document.fonts?.ready.then(() => alive && setTick((n) => n + 1));
    return () => {
      alive = false;
      window.removeEventListener('resize', onResize);
      window.clearTimeout(t);
    };
  }, []);

  // close "More" on outside click
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [open]);

  const hidden = new Set(fold.hidden ?? []);
  const folded = tabs.filter((t) => hidden.has(t.key));
  const activeFolded = folded.find((t) => t.key === active);
  const select = (key: string) => {
    setOpen(false);
    onSelect(key);
  };

  return (
    <div className="cats" ref={rowRef} role="tablist" aria-label="Categories">
      {tabs.map((t) => (
        <button
          key={t.key}
          className={cx('cat', active === t.key && 'on', hidden.has(t.key) && 'hid')}
          role="tab"
          aria-selected={active === t.key}
          onClick={() => select(t.key)}
        >
          <Icon name={t.icon} className="sm" />
          {t.label}
          <span className="n">{t.count}</span>
        </button>
      ))}
      <div
        className={cx('morew', open && 'open')}
        ref={moreRef}
        style={!measuring && folded.length === 0 ? { display: 'none' } : undefined}
      >
        <button
          className={cx('cat', !measuring && !!activeFolded && 'on')}
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => folded.length > 0 && setOpen((o) => !o)}
        >
          <span>{!measuring && activeFolded ? activeFolded.label : 'More'}</span>
          <span className="n">{measuring ? '' : activeFolded ? activeFolded.count : folded.length}</span>
          <Icon name="chevD" className="sm chev" />
        </button>
        <div className="mdd" role="menu">
          {folded.map((t) => (
            <button key={t.key} className={active === t.key ? 'on' : ''} role="menuitem" onClick={() => select(t.key)}>
              <Icon name={t.icon} className="sm" />
              {t.label}
              <span className="n">{t.count}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
