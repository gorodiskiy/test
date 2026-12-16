import { Link } from 'react-router-dom';
import type { Article } from '../data/articles';
import { AUTHORS, displayName } from '../data/authors';
import { fmtDate } from '../lib/format';
import { Avatar } from './Avatar';
import { Cover } from './Cover';
import { Icon } from './Icon';

export const articlePath = (a: Pick<Article, 'id'>) => `/articles/${a.id}`;

interface ArticleCardProps {
  article: Article;
  /** "post" = listing grid/list card (.pc), "related" = compact card under an article (.rc). */
  variant?: 'post' | 'related';
}

export function ArticleCard({ article: a, variant = 'post' }: ArticleCardProps) {
  const au = AUTHORS[a.author];
  if (variant === 'related')
    return (
      <Link className="card rc" to={articlePath(a)}>
        <Cover article={a} />
        <h3>{a.title}</h3>
        <div className="meta nw">
          <span className="who">
            <Avatar slug={a.author} size="sm" />
            {displayName(au)}
          </span>
          <span className="sep" />
          {fmtDate(a.date)}
          <span className="sep" />
          {`${a.readMinutes} min`}
        </div>
      </Link>
    );
  return (
    <Link className="card pc" to={articlePath(a)}>
      <Cover article={a} />
      <div className="tx">
        <h3>{a.title}</h3>
        <p>{a.excerpt}</p>
        <div className="meta nw">
          <span className="who">
            <Avatar slug={a.author} size="sm" />
            {displayName(au)}
          </span>
          <span className="sep" />
          {fmtDate(a.date)}
          <span className="sep" />
          <Icon name="clock" className="xs" />
          {`${a.readMinutes} min`}
        </div>
      </div>
    </Link>
  );
}
