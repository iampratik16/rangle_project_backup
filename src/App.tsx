// HashRouter (not BrowserRouter): the app is served as static files from a GCS
// bucket with no SPA rewrite, so path-based deep links 404 on refresh. Hash routes
// (/#/call/:id) keep the server serving index.html, so refresh + shared links work.
import { HashRouter, Routes, Route } from 'react-router-dom';
import Shell from './components/Shell';
import CallList from './pages/CallList';
import AtelierDetail from './pages/AtelierDetail';
import Observatory from './pages/Observatory';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Shell><CallList /></Shell>} />
        <Route path="/observatory" element={<Shell><Observatory /></Shell>} />
        <Route path="/call/:id" element={<AtelierDetail />} />
      </Routes>
    </HashRouter>
  );
}
