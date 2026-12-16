import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
// Shared tokens/base first: it carries the Google Fonts @import, which must lead the CSS bundle.
import './styles/tokens-and-base.css';
import App from './App';
import { ToastProvider } from './components/Toast';

/*
 * HashRouter keeps the static preview build (dist/) working from any host or sub-folder
 * without server rewrites: URLs look like index.html#/articles/<slug>.
 *
 * In an app served with history-API fallback, switch to BrowserRouter:
 *
 *   import { BrowserRouter } from 'react-router-dom';
 *   <BrowserRouter basename="/blog">   // basename = the path the blog is mounted under
 *     <App />
 *   </BrowserRouter>
 *
 * Nothing else changes: all links are router <Link>s and in-page anchors use the router hash.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ToastProvider>
        <App />
      </ToastProvider>
    </HashRouter>
  </StrictMode>,
);
