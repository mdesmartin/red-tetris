// function App() {

//   return (
//     <div className="w-full flex justify-center text-white bg-blue-900">HELLO THERE</div>
//   )
// }

// export default App

// src/client/App.tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TestPage from './pages/TestPage.tsx';
import LobbyPage from './pages/LobbyPage.tsx';
import GamePage from './pages/GamePage.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="bg-slate-900 text-slate-100 min-h-screen">
        <div className="border-b border-slate-800">
          <nav className="max-w-6xl mx-auto px-4 py-3 flex gap-4 text-sm">
            <Link className="hover:underline" to="/test">Test</Link>
            <Link className="hover:underline" to="/lobby">Lobby</Link>
            <Link className="hover:underline" to="/room/player">Game</Link>
          </nav>
        </div>
        <Routes>
        <Route path="/test" element={<TestPage />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path=":room/:player" element={<GamePage />} />
        <Route path="/" element={<LobbyPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
