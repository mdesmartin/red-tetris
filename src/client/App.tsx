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
      <div style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
        <nav style={{ display: 'flex', gap: 12 }}>
          <Link to="/test">Test</Link>
          <Link to="/lobby">Lobby</Link>
          <Link to="/room/player">Game</Link>
        </nav>
      </div>
      <Routes>
        <Route path="/test" element={<TestPage />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path=":room/:player" element={<GamePage />} />
        <Route path="/" element={<LobbyPage />} />
      </Routes>
    </BrowserRouter>
  );
}
