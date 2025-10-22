import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

export default function HomePage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState('room1');
  const [player, setPlayer] = useState('player1');
  const [error, setError] = useState('');
  const [roomSetupExpanded, setRoomSetupExpanded] = useState(false);

  const checkUsername = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !player) {
      setError('Both the room id and username are mandatory')
      return;
    }
    socket.emit('checkUsername', { roomId: room, username: player });
  };

  socket.on('canJoin', () => {
    navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`);
  })

  socket.on('cannotJoin', () => {
    setError('There already is a player with this username in the room')
  })

  const goToSoloGame = () => {
    const soloRoom = `SOLO_${Date.now()}`;
    const soloPlayer = 'Player';

    socket.off('canJoin');

    socket.once('canJoin', () => {
      socket.emit('roomJoin', { roomId: soloRoom, username: soloPlayer });

      socket.once('gameStart', (firstTetromino) => {
        navigate("/game", {
          state: { 
            room: soloRoom, 
            player: soloPlayer, 
            firstTetromino,
            soloGame: true 
          }
        });

		socket.on('canJoin', () => {
          navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`);
        });
      });

      socket.emit('gameStart', soloRoom);
    });

    socket.emit('checkUsername', { roomId: soloRoom, username: soloPlayer });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-lg shadow p-6">
        {!roomSetupExpanded ? (
          <div>
            <h1 className="text-2xl font-semibold">Home</h1>
            <p className="text-sm text-slate-300 mt-1">What type of tetris would you like to play ?</p>
            <button
              onClick={() => goToSoloGame()}
              className='w-full rounded bg-indigo-500 hover:bg-indigo-600 px-4 py-2 mt-4 font-medium'
            >
              Solo
            </button>
            <button
              onClick={() => setRoomSetupExpanded(true)}
              className='w-full rounded bg-orange-500 hover:bg-orange-600 px-4 py-2 mt-4 font-medium'
            >
              Multi
            </button>
          </div>
        ) : (
          <form onSubmit={checkUsername} className="mt-2 space-y-4">
            <div className='flex flex-col gap-4'>
              <div>
                <h1 className="text-2xl font-semibold">Game setup</h1>
                <p className="text-sm text-slate-300 mt-1">Setup username and room id</p>
                <p className='text-sm text-red-400 mt-2'>{ error }</p>
              </div>
              <div>
                <label className="block text-sm mb-1">Username</label>
                <input
                  className="w-full rounded border border-slate-600 bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={player}
                  onChange={(e) => setPlayer(e.target.value)}
                  placeholder="player name"
                  />
              </div>
              <div>
                <label className="block text-sm mb-1">Room</label>
                <input
                  className="w-full rounded border border-slate-600 bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="room name"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
              >
                Join / Create Game
              </button>
            </div>
            <button
              onClick={() => setRoomSetupExpanded(false)}
              className='text-sm text-slate-300 hover:underline'
            >
              Go back to home
            </button>
          </form>
        )}
      </div>
    </div>
  );
}


