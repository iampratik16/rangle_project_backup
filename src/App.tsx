// HashRouter (not BrowserRouter): the app is served as static files from a GCS
// bucket with no SPA rewrite, so path-based deep links 404 on refresh. Hash routes
// (/#/call/:id) keep the server serving index.html, so refresh + shared links work.
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Shell from './components/Shell';
import CallList from './pages/CallList';
import AtelierDetail from './pages/AtelierDetail';

// Observatory is ADMIN-ONLY and its data (observatory.json) carries raw pipeline
// telemetry — model names (gemini-…) and costs. Lazy-load it so that data is
// code-split into its own chunk and NEVER ships in the client's main bundle; it's
// only fetched if an admin navigates to /observatory. See NOTES.md.
const Observatory = lazy(() => import('./pages/Observatory'));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Shell><CallList /></Shell>} />
        <Route
          path="/observatory"
          element={<Shell><Suspense fallback={null}><Observatory /></Suspense></Shell>}
        />
        <Route path="/call/:id" element={<AtelierDetail />} />
      </Routes>
    </HashRouter>
  );
}
