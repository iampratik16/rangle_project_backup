import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Shell from './components/Shell';
import CallList from './pages/CallList';
import AtelierDetail from './pages/AtelierDetail';
import Observatory from './pages/Observatory';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shell><CallList /></Shell>} />
        <Route path="/observatory" element={<Shell><Observatory /></Shell>} />
        <Route path="/call/:id" element={<AtelierDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
