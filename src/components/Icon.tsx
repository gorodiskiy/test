import type { CSSProperties } from 'react';
import { ICONS, type IconName } from '../lib/icons';
import { cx } from '../lib/cx';

export type { IconName };

interface IconProps {
  name: IconName;
  /** Extra classes, e.g. "sm" | "xs" | "lg" plus any page hook ("chev", "cv", "go2"). */
  className?: string;
  style?: CSSProperties;
}

/** Stroke icon: <svg class="i ..."> with the same path data as GB.icon(). Decorative (aria-hidden). */
export function Icon({ name, className, style }: IconProps) {
  return (
    <svg
      className={cx('i', className)}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={style}
      // Static, trusted path data from lib/icons.ts.
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
