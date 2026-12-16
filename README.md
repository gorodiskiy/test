# Geonix Blog — React + TypeScript

A 1:1 port of the static blog in `../blog/` (listing, article, authors) to React 18 + TypeScript +
react-router-dom v6. Plain CSS, no UI or CSS-in-JS libraries. Markup, class names, data and behaviour
match the original. Screenshots of the build are pixel-identical to the static pages at 1440×900 and 390×844.

## What's inside

```
src/
  main.tsx                 Router + ToastProvider bootstrap (HashRouter; see "Routing")
  App.tsx                  Routes + scroll-to-top on page change
  pages/
    BlogListing.tsx        /                 hero search, featured, toolbar, grid/list, pager, authors strip
    ArticlePage.tsx        /articles/:slug   single article template (TOC scrollspy, share, AI links, code copy, related)
    AuthorsPage.tsx        /authors          search + topic filter, author cards, #slug highlight, hiring block
  components/
    SiteHeader.tsx  SiteFooter.tsx  SiteLink.tsx      site chrome (dropdowns, burger menu, placeholder links)
    SearchBox.tsx                                     Google-style combobox (completions, articles, topics/authors, recent, trending, did-you-mean)
    CategoryTabs.tsx                                  category row with "priority+" overflow into "More (N)"
    ArticleCard.tsx  Cover.tsx  Avatar.tsx  Icon.tsx  cards, deterministic orbit cover art, avatars, typed icons
    Toast.tsx  Reveal.tsx                             toast context (useToast), .rv fade-in (useReveal / <Reveal>)
    ArticleTables.tsx                                 article-body tables: <TableFrame> shell (caption, scroll arrows, custom scrollbar, sticky 1st column)
                                                      + comparison (.t.cmp, featured column), reference (.t.ref.striped), status (.t.status)
  data/                    categories.ts, authors.ts, articles.ts: typed demo data (Category, Author, Article)
  lib/
    search.ts              search engine: pure functions (tokens, score, complete, didYouMean, highlight, boldCompletion)
    icons.ts               SVG path data + IconName type
    format.ts clipboard.ts cx.ts useDocumentTitle.ts
  styles/
    tokens-and-base.css    design tokens, resets, shared components (from blog/_src/blog.css, class names unchanged)
    listing.css article.css authors.css   page styles, every selector scoped under .pg-listing / .pg-article / .pg-authors
dist/                      prebuilt static preview (committed)
```

## Run

```bash
bun install          # or: npm install
npm run dev          # Vite dev server
npm run build        # production build -> dist/
npm run typecheck    # tsc --noEmit (strict)
bun test             # unit tests for the search engine + cover seeding
```

With Bun only (no Node): `bunx --bun vite build` and `bunx --bun tsc --noEmit`.
The tests import the `vitest` API, which `bun test` supports natively. To run them with Vitest instead, add `vitest` as a dev dependency.

`dist/` works from any static host or sub-folder (`base: './'`). It also works when opened from disk, because
`vite.config.ts` emits one classic deferred script plus one stylesheet. If you only serve over http, you can drop that tweak.

## Routing

| Path | Page |
|---|---|
| `/` | BlogListing. `/?author=<slug>` filters by author and shows a removable chip |
| `/articles/:slug` | ArticlePage. **Any slug renders the same single article template**, including unknown ones |
| `/authors` | AuthorsPage. `/authors#<slug>` scrolls to and highlights that author's card |
| anything else | redirects to `/` |

`main.tsx` uses `HashRouter` (URLs look like `index.html#/articles/<slug>`), so the static build needs no
server rewrites. Inside an app with history-API fallback, switch to:

```tsx
<BrowserRouter basename="/blog"><App /></BrowserRouter>
```

Links are router `<Link>`s. In-page anchors (TOC, heading `#` links, author faces) use the router hash, so they
work with both routers. Links that were `href="#"` placeholders in the source (Services, Pricing, Log in,
footer, socials, CTAs) are `<SiteLink>` without `to`. Give them a `to` (internal) or swap in a real `<a href>`.

## Plugging into an existing app

1. Copy `src/components`, `src/styles`, `src/data`, `src/lib` and `src/pages`.
2. Import `styles/tokens-and-base.css` once at your app root. **It is global:** it sets resets (`*`, `html`,
   `body`, `a`, `button`, …), the `--bg/--text/...` tokens and the Google Fonts import (Inter, Onest, JetBrains Mono).
   If your app has its own resets, review that file first. The page CSS files are already scoped and are imported by their pages.
3. Wrap the pages in `<ToastProvider>` (the article copy and share buttons and the authors "Apply" button use `useToast()`).
4. Mount the routes under your router:

```tsx
<Route path="/blog" element={<BlogListing />} />
<Route path="/blog/authors" element={<AuthorsPage />} />
<Route path="/blog/articles/:slug" element={<ArticlePage />} />
```

Internal links are absolute (`/`, `/authors`, `/articles/<id>`, `/?author=<slug>`). Use a `basename` or prefix them in
`ArticleCard.articlePath`, `SiteHeader`, `SiteFooter` and the pages if the blog lives under a sub-path of a larger router.

## Replacing the demo data

- **Articles**: `src/data/articles.ts` (`ARTICLES`, `Article`). Used by `BlogListing` (pool, counts, sort, pagination),
  `SearchBox` (suggestions), `AuthorsPage` (latest post per author) and `ArticlePage` (related posts).
- **Authors**: `src/data/authors.ts` (`AUTHORS`, `Author`). Used by cards, avatars, the authors page and search.
- **Categories**: `src/data/categories.ts`.
- **Search**: `searchEngine` in `lib/search.ts` is built from the demo data. For API data, build one with
  `createSearchEngine({ articles, categories, authors })` once the data has loaded, or move search server-side and keep
  `highlight`/`boldCompletion` for rendering.
- Fetch the data in a loader or hook and pass it down, replacing the module imports.
- Some marketing numbers are hard-coded copy, as in the source: "124 articles / 6 authors / 2.4M monthly readers",
  "Search 124 guides…", the authors stats strip and "12,400+ developers".

## The single article template

`ArticlePage` always renders the featured article, "How to Set Up Residential Proxies for Web Scraping in 2025".
`:slug` is ignored, and the page is remounted per slug so its UI state resets. As in the source, some header facts are
literal copy rather than data: "June 22, 2025 · 9 min read · 48.2K views" and the author-box bio. To render real posts:

1. Load the article by `useParams().slug` and render your CMS HTML/MDX in place of the prose JSX.
2. Keep giving section `<h2>`s ids and derive `SECTIONS` (TOC + scrollspy) from them.
3. Code blocks: `<CodeBlock file lang>` handles the filename bar and Copy.

## Parity notes

- Source quirks kept on purpose: the "No" feedback button shows an unflipped thumb (the source's inline flip was
  lost by its icon hydration). The search dropdown also closes after ↗ fill, Did-you-mean and recent-search
  edits, as the source does (see `rebuildClosed` in `SearchBox.tsx` to change this).
- Small, intentional deviations: the article byline links to `/authors#<slug>` (the source linked to `/authors`).
  "Reset filters" also removes the `?author=` URL param. Category overflow is re-measured once web fonts finish
  loading. Extra a11y attributes were added (`role="status"` on the toast, `aria-selected` on options, `aria-expanded` on Share).
