import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Shell from './components/Shell';
import CallList from './pages/CallList';
import CallDetail from './pages/CallDetail';
import Observatory from './pages/Observatory';

export default function App() {
  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<CallList />} />
          <Route path="/call/:id" element={<CallDetail />} />
          <Route path="/observatory" element={<Observatory />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  );
}
