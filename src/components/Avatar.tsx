import { AUTHORS, type AuthorSlug } from '../data/authors';
import { cx } from '../lib/cx';

interface AvatarProps {
  slug: AuthorSlug;
  size?: 'sm' | 'lg' | 'xl';
  className?: string;
}

/** Initials on the author's gradient (rendered as <span class="av">, like GB.avatar()). */
export function Avatar({ slug, size, className }: AvatarProps) {
  const a = AUTHORS[slug];
  return (
    <span
      className={cx('av', size, className)}
      style={{ background: `linear-gradient(135deg,${a.gradient[0]},${a.gradient[1]})` }}
      title={a.name}
    >
      {a.initials}
    </span>
  );
}
