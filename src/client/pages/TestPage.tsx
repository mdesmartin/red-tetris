import { useEffect, useState } from 'react';
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

function TestPage() {
  const [message, setMessage] = useState('');
  const [roomId, setRoomId] = useState('');
  const [players, setPlayers] = useState('');
  const [response, setResponse] = useState('');

  useEffect(() => {
    socket.on('message', (msg) => {
      setResponse(msg);
    });

    socket.on('roomjoin', (room) => {
      setPlayers(room.players.join())
    })

    return () => {
      socket.off('message');
    };
  }, []);

  function sendMessage() {
    socket.emit('message', message);
  };

  function joinTest() {
    socket.emit('roomjoin', roomId);
  }

  return (
    <div style={{ padding: 20 }}>
      <div className='m-6'>
        <h1>Message Test</h1>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message"
        />
        <button onClick={sendMessage}>Send</button>
        <p><strong>Server:</strong> {response}</p>
      </div>
      <div className='m-6'>
        <h1>Join Room Test</h1>
        <input
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="Type a room id"
        />
        <button onClick={joinTest}>Test Join Room</button>
        <div className='m-2'>
          Players : {players}
        </div>
      </div>
    </div>
  );
}

export default TestPage;


