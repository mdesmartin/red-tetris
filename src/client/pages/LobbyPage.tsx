import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function LobbyPage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState('room1');
  const [player, setPlayer] = useState('player1');

  const goToGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !player) return;
    navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold">Lobby</h1>
        <p className="text-sm text-slate-300 mt-1">Enter a room and your player name.</p>

        <form onSubmit={goToGame} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm mb-1">Room</label>
            <input
              className="w-full rounded border border-slate-600 bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="room name"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Player</label>
            <input
              className="w-full rounded border border-slate-600 bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
              placeholder="player name"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded bg-indigo-500 hover:bg-indigo-600 px-4 py-2 font-medium"
          >
            Join Game
          </button>
        </form>

        <div className="mt-4 text-right">
          <Link to="/test" className="text-sm text-slate-300 hover:underline">Go to Test</Link>
        </div>
      </div>
    </div>
  );
}


