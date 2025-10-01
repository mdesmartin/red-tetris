// function App() {

//   return (
//     <div className="w-full flex justify-center text-white bg-blue-900">HELLO THERE</div>
//   )
// }

// export default App

// src/client/App.tsx
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

function App() {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');

  useEffect(() => {
    socket.on('message', (msg) => {
      setResponse(msg);
    });

    return () => {
      socket.off('message');
    };
  }, []);

  const sendMessage = () => {
    socket.emit('message', message);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>WebSocket Test</h1>
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message"
      />
      <button onClick={sendMessage}>Send</button>
      <p><strong>Server:</strong> {response}</p>
    </div>
  );
}

export default App;
