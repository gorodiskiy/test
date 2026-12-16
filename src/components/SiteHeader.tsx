import { useState, type MouseEvent } from 'react';
import type { IconName } from '../lib/icons';
import { cx } from '../lib/cx';
import { Icon } from './Icon';
import { SiteLink } from './SiteLink';

export type ActivePage = 'blog' | 'article' | 'authors';

interface DdItem {
  to?: string;
  icon: IconName;
  title: string;
  sub: string;
  on?: boolean;
}

/** Drop the focus after a click so the :focus-within dropdown closes after SPA navigation. */
const blurTarget = (e: MouseEvent<HTMLElement>) => e.currentTarget.blur();

function Dropdown({ items }: { items: DdItem[] }) {
  return (
    <div className="dd">
      {items.map((it) => (
        <SiteLink key={it.title} to={it.to} className={it.on ? 'on' : ''} onClick={blurTarget}>
          <Icon name={it.icon} className="sm" />
          <span>
            <b>{it.title}</b>
            <small>{it.sub}</small>
          </span>
        </SiteLink>
      ))}
    </div>
  );
}

/** Sticky site header: wordmark, hover/focus dropdowns, CTA and the ≤820px burger menu. */
export function SiteHeader({ active }: { active: ActivePage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-h">
      <div className="wrap">
        <nav className="nav" aria-label="Main">
          <SiteLink to="/" className="wm" aria-label="Geonix home">
            Geonix
          </SiteLink>
          <div className="item hide-t" tabIndex={0}>
            Services
            <Icon name="chevD" className="sm" />
            <Dropdown
              items={[
                { icon: 'home', title: 'Residential proxy', sub: '47M+ rotating IPs' },
                { icon: 'server', title: 'ISP proxy', sub: 'Static IPs of real ISPs' },
                { icon: 'phone', title: 'Mobile proxy', sub: '4G/5G carrier IPs' },
                { icon: 'globe', title: 'IPv4 proxy', sub: 'Dedicated datacenter IPs' },
                { icon: 'layers', title: 'IPv6 proxy', sub: '/48 subnets' },
              ]}
            />
          </div>
          <div className="item hide-t" tabIndex={0}>
            Tools
            <Icon name="chevD" className="sm" />
            <Dropdown
              items={[
                { icon: 'shield', title: 'Proxy checker', sub: 'Test any proxy in seconds' },
                { icon: 'search', title: 'IP lookup', sub: 'Location, ASN and type' },
                { icon: 'chart', title: 'Speed test', sub: 'Latency by location' },
              ]}
            />
          </div>
          <div className="item on" tabIndex={0}>
            Resources
            <Icon name="chevD" className="sm" />
            <Dropdown
              items={[
                { to: '/', icon: 'book', title: 'Blog', sub: 'Guides, tutorials, reviews', on: active === 'blog' || active === 'article' },
                { to: '/authors', icon: 'users', title: 'Authors', sub: 'Who writes for Geonix', on: active === 'authors' },
                { icon: 'file', title: 'Documentation', sub: 'API and setup guides' },
                { icon: 'info', title: 'FAQ', sub: 'Buying, pricing, setup' },
              ]}
            />
          </div>
          <SiteLink className="item">Locations</SiteLink>
          <SiteLink className="item hide-t">Pricing</SiteLink>
          <span className="sp" />
          <span className="lang">
            <Icon name="globe" className="sm" />
            EN
            <Icon name="chevD" className="xs" />
          </span>
          <SiteLink className="item login">Log in</SiteLink>
          <SiteLink className="btn btn-primary sm">Contact sales</SiteLink>
          <button className="burger" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? 'x' : 'menu'} />
          </button>
        </nav>
        <div className={cx('mnav', menuOpen && 'on')} id="mnav">
          <SiteLink onClick={closeMenu}>
            Services
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <SiteLink onClick={closeMenu}>
            Tools
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <SiteLink to="/" className={active !== 'authors' ? 'on' : ''} onClick={closeMenu}>
            Blog
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <SiteLink to="/authors" className={active === 'authors' ? 'on' : ''} onClick={closeMenu}>
            Authors
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <SiteLink onClick={closeMenu}>
            Locations
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <SiteLink onClick={closeMenu}>
            Pricing
            <Icon name="chevR" className="sm" />
          </SiteLink>
          <div className="div" />
          <SiteLink onClick={closeMenu}>
            Log in
            <Icon name="chevR" className="sm" />
          </SiteLink>
        </div>
      </div>
    </header>
  );
}
