import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { Link } from 'react-router-dom';

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  /** Router path ("/authors", "/?author=x", "/authors#slug"). Omit for a placeholder link. */
  to?: string;
};

/**
 * Internal links go through react-router. Links without `to` are the source's `href="#"`
 * placeholders (Services, Pricing, footer, ...): they keep the native "jump to top" behaviour
 * without touching the router, which matters under HashRouter. Replace with real URLs when wiring up.
 */
export function SiteLink({ to, onClick, children, ...rest }: SiteLinkProps) {
  if (to)
    return (
      <Link to={to} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    e.preventDefault();
    window.scrollTo({ top: 0 });
  };
  return (
    <a href="#" onClick={handle} {...rest}>
      {children}
    </a>
  );
}
