import { Link } from 'react-router-dom';

export default function LobbyPage() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Lobby</h1>
      <p>Create or join a room</p>
      <nav style={{ marginTop: 12 }}>
        <Link to="/test">Go to Test</Link>
      </nav>
    </div>
  );
}


