import { useParams, Link } from 'react-router-dom';

type RouteParams = {
  room: string;
  player: string;
};

export default function GamePage() {
  const { room, player } = useParams<RouteParams>();

  return (
    <div style={{ padding: 20 }}>
      <h1>Game</h1>
      <p>Room: <strong>{room}</strong></p>
      <p>Player: <strong>{player}</strong></p>
      <nav style={{ marginTop: 12 }}>
        <Link to="/lobby">Back to Lobby</Link>
      </nav>
    </div>
  );
}


