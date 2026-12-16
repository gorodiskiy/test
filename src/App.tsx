import { useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import ArticlePage from './pages/ArticlePage';
import AuthorsPage from './pages/AuthorsPage';
import BlogListing from './pages/BlogListing';

/** New page → start at the top (pages handle their own #hash scrolling afterwards). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

/** Remount the article template per slug so per-article UI state (share menu, feedback, copy) resets. */
function ArticleRoute() {
  const { slug = '' } = useParams();
  return <ArticlePage key={slug} />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<BlogListing />} />
        <Route path="/authors" element={<AuthorsPage />} />
        {/* Any slug renders the single article template (see README). */}
        <Route path="/articles/:slug" element={<ArticleRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
