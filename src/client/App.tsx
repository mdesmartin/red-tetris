import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import HomePage from './pages/HomePage.tsx';
import GamePage from './pages/GamePage.tsx';
import LobbyPage from './pages/LobbyPage.tsx';
import { SpaceBackground } from './components/SpaceBackground.tsx';
import '@google/model-viewer';

function RedirectOnReload({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const entries = (performance as any).getEntriesByType?.('navigation') || [];
      const navType = entries.length ? entries[0].type : (performance as any).navigation?.type;
      const isReload = navType === 'reload' || navType === (performance as any).navigation?.TYPE_RELOAD;
      if (isReload && location.pathname == '/game') {
        navigate('/', { replace: true });
      }
    } catch {}
  }, []);

  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path=":roomId/:username" element={<LobbyPage />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RedirectOnReload>
        <SpaceBackground />
        <div className="min-h-screen text-slate-100">
          <AppRoutes />
        </div>
      </RedirectOnReload>
    </BrowserRouter>
  );
}
