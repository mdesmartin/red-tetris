import { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { Room } from '../../shared/DTO';
import { TetrominoKind } from '../game/types';

const socket = io('http://localhost:3001');

function TestPage() {
  const [message, setMessage] = useState('');
  const [roomId, setRoomId] = useState('');
  const [players, setPlayers] = useState('');
  const [tetrominos, setTetrominos] = useState('');
  const [response, setResponse] = useState('');

  useEffect(() => {
    socket.on('message', (msg) => {
      setResponse(msg);
    });

    socket.on('roomJoin', (room: Room) => {
      setPlayers(room.playersId.join())
    })

    socket.on('gameStart', (tetrominos: TetrominoKind[]) => {
      setTetrominos(tetrominos.join())
    })

    return () => {
      socket.off('message');
    };
  }, []);

  function sendMessage() {
    socket.emit('message', message);
  };

  function joinTest() {
    console.log("Joining " + roomId)
    socket.emit('roomJoin', roomId);
  }

  function startTest() {
    console.log("Starting: " + roomId)
    socket.emit('gameStart', roomId)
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
        <button className='bg-blue-500 p-2 rounded-lg' onClick={sendMessage}>Send</button>
        <p><strong>Server:</strong> {response}</p>
      </div>
      <div className='m-6'>
        <h1>Join Room Test</h1>
        <input
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="Type a room id"
        />
        <button className='bg-blue-500 p-2 rounded-lg' onClick={joinTest}>Test Join Room</button>
        <div className='m-2'>
          Players : {players}
        </div>
      </div>
      <div className='m-6'>
        <h1>Start Game Test</h1>
        <button className='bg-blue-500 p-2 rounded-lg'onClick={startTest}>Test Start Game</button>
        <div className='m-2'>
          Tetronimos : {tetrominos}
        </div>
      </div>
    </div>
  );
}

export default TestPage;


