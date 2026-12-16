import { SiteLink } from './SiteLink';

type Col = [string, Array<[string, string?]>];

const COLS: Col[] = [
  ['Products', [['IPv4 proxy'], ['IPv6 proxy'], ['ISP proxy'], ['Mobile proxy'], ['Residential proxy']]],
  ['Company', [['Affiliate program'], ['Documentation'], ['Blog', '/'], ['Authors', '/authors'], ['Locations']]],
  ['Locations', [['USA'], ['Ukraine'], ['Germany'], ['All locations']]],
  ['Our community', [['Facebook'], ['YouTube'], ['Telegram']]],
];

export function SiteFooter() {
  return (
    <footer className="site-f">
      <div className="wrap">
        <div className="cols">
          <div>
            <SiteLink to="/" className="wm">
              Geonix
            </SiteLink>
            <p className="dim" style={{ fontSize: 14, marginTop: 16, maxWidth: 240 }}>
              Premium proxy solutions for businesses and developers worldwide.
            </p>
          </div>
          {COLS.map(([h, links]) => (
            <div key={h}>
              <h5>{h}</h5>
              {links.map(([t, to]) => (
                <SiteLink key={t} to={to}>
                  {t}
                </SiteLink>
              ))}
            </div>
          ))}
        </div>
        <div className="bot">
          <span>© 2026 Geonix. All Rights Reserved</span>
          <nav>
            <SiteLink>Public offer</SiteLink>
            <SiteLink>Privacy policy</SiteLink>
            <SiteLink>Return policy</SiteLink>
            <SiteLink>Cookie policy</SiteLink>
          </nav>
        </div>
      </div>
    </footer>
  );
}
