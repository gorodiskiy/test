/** Blog categories (demo data, ported 1:1 from GB.cats in blog.js). */
import type { IconName } from '../lib/icons';

export type CategorySlug =
  | "proxies"
  | "scrapers"
  | "tutorials"
  | "reviews"
  | "guides"
  | "ai"
  | "browser"
  | "security"
  | "ecommerce"
  | "seo"
  | "social"
  | "news";

export interface Category {
  slug: CategorySlug;
  label: string;
  icon: IconName;
}

/** Blog categories, in display order. */
export const CATEGORIES: Record<CategorySlug, Category> = {
  proxies: { slug: "proxies", label: "Proxies", icon: "globe" },
  scrapers: { slug: "scrapers", label: "Scrapers", icon: "bot" },
  tutorials: { slug: "tutorials", label: "Tutorials", icon: "code" },
  reviews: { slug: "reviews", label: "Reviews", icon: "star" },
  guides: { slug: "guides", label: "Guides", icon: "book" },
  ai: { slug: "ai", label: "AI", icon: "spark" },
  browser: { slug: "browser", label: "Browser", icon: "browser" },
  security: { slug: "security", label: "Security", icon: "shield" },
  ecommerce: { slug: "ecommerce", label: "E-commerce", icon: "tag" },
  seo: { slug: "seo", label: "SEO", icon: "search" },
  social: { slug: "social", label: "Social media", icon: "users" },
  news: { slug: "news", label: "News", icon: "rss" },
};

export const CATEGORY_LIST: Category[] = Object.values(CATEGORIES);
