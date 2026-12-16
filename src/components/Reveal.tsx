import { createElement, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/cx';

/**
 * Fade-in on scroll (the `.rv` → `.rv.in` pattern of GB.reveal()).
 * Returns a ref to attach and whether the element has been revealed. Like the original,
 * everything is force-revealed after 1.2s so nothing stays hidden if the observer never fires.
 */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  // layout effect: start observing (and the fallback timer) before first paint, like the source
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        }),
      { rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    const t = window.setTimeout(() => setShown(true), 1200);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  return [ref, shown] as const;
}

/** className helper for elements using useReveal directly. */
export const rv = (shown: boolean) => cx('rv', shown && 'in');

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article';
  children?: ReactNode;
};

/** <Reveal className="card ..."> renders a `.rv` element that gets `.in` once visible. */
export function Reveal({ as = 'div', className, children, ...rest }: RevealProps) {
  const [ref, shown] = useReveal<HTMLElement>();
  return createElement(as, { ref, className: cx(className, rv(shown)), ...rest }, children);
}
