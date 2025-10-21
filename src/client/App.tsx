import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.tsx';
import GamePage from './pages/GamePage.tsx';
import LobbyPage from './pages/LobbyPage.tsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path=":roomId/:username" element={<LobbyPage />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="bg-slate-900 text-slate-100 min-h-screen">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}
