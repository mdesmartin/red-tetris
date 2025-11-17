import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

export default function HomePage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState('room1');
  const [player, setPlayer] = useState('player1');
  const [error, setError] = useState('');
  const [roomSetupExpanded, setRoomSetupExpanded] = useState(false);

  const checkRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !player) {
      setError('Both the room id and username are mandatory')
      return;
    }
    socket.emit('checkRoom', { roomId: room, username: player });
  };

  socket.on('canJoin', () => {
    navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`, {state: { roomChecked: true }});
  })

  socket.on('cannotJoin', (message) => {
    setError(message);
  })

  const goToSoloGame = () => {
    const soloRoom = `SOLO_${Date.now()}`;
    const soloPlayer = 'Player';

    socket.off('canJoin');

    socket.once('canJoin', () => {
      socket.emit('roomJoin', { roomId: soloRoom, username: soloPlayer });

      socket.once('gameStart', (obj) => {
        navigate("/game", {
          state: { 
            room: soloRoom, 
            player: soloPlayer, 
            firstTetromino: obj.firstTetromino,
            hardcoreMode: obj.hardcoreMode,
            soloGame: true 
          }
        });

		  socket.on('canJoin', () => {
          navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`);
        });
      });

      socket.emit('gameStart', soloRoom);
    });

    socket.emit('checkRoom', { roomId: soloRoom, username: soloPlayer });
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <model-viewer
        src="/discoball.glb"
        alt="A 3D model of a robot"
        auto-rotate
        style={{ width: "800px", height: "800px", position: "absolute"}}
      ></model-viewer>
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-lg shadow p-6 z-10">
        {!roomSetupExpanded ? (
          <div>
            <h1 className="text-2xl font-semibold">Home</h1>
            <p className="text-sm text-gray-400 dark:text-slate-300 mt-1">What type of tetris would you like to play ?</p>
            <button
              onClick={() => goToSoloGame()}
              className='w-full rounded bg-indigo-500 hover:bg-indigo-600 text-slate-100 px-4 py-2 mt-4 font-medium'
            >
              Solo
            </button>
            <button
              onClick={() => setRoomSetupExpanded(true)}
              className='w-full rounded bg-orange-500 hover:bg-orange-600 text-slate-100 px-4 py-2 mt-4 font-medium'
            >
              Multi
            </button>
          </div>
        ) : (
          <form onSubmit={checkRoom} className="mt-2 space-y-4">
            <div className='flex flex-col gap-4'>
              <div>
                <h1 className="text-2xl font-semibold">Game setup</h1>
                <p className="text-sm text-gray-400 dark:text-slate-300 mt-1">Setup username and room id</p>
                <p className='text-sm text-red-400 mt-2'>{ error }</p>
              </div>
              <div>
                <label className="block text-sm mb-1">Username</label>
                <input
                  className="w-full rounded bg-pink-200 dark:bg-slate-700 px-3 py-2 outline-none focus:ring-2 dark:focus:ring-indigo-500"
                  value={player}
                  onChange={(e) => setPlayer(e.target.value)}
                  placeholder="player name"
                  />
              </div>
              <div>
                <label className="block text-sm mb-1">Room</label>
                <input
                  className="w-full rounded bg-pink-200 dark:bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="room name"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded text-slate-100 bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
              >
                Join / Create Game
              </button>
            </div>
            <button
              onClick={() => setRoomSetupExpanded(false)}
              className='text-sm  text-gray-400 dark:text-slate-300 hover:underline'
            >
              Go back to home
            </button>
          </form>
        )}
      </div>
    </div>
  );
}


