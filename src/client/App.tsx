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
        {/* <div className="border-b border-slate-800">
          <nav className="max-w-6xl mx-auto px-4 py-3 flex gap-4 text-sm">
            <Link className="hover:underline" to="/lobby">Lobby</Link>
            <Link className="hover:underline" to="/roomId/username">Game</Link>
          </nav>
        </div> */}
        <Routes>
        <Route path=":roomId/:username" element={<LobbyPage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/" element={<HomePage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
