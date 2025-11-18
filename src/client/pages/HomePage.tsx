import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

export default function HomePage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState('Studio54');
  const [player, setPlayer] = useState('Tony Manero');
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
    <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-8">
      <model-viewer
        src="/discoball.glb"
        alt="A 3D model of a disco ball"
        auto-rotate
        rotation-per-second="15deg"
        style={{ width: "800px", height: "800px", position: "absolute"}}
      ></model-viewer>
      <h1 className="text-7xl font-black title-glow bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent z-10">
        CosmicDiscoTetris ✨
      </h1>
      <div className="w-full max-w-md glass-bright rounded-2xl shadow-2xl shadow-purple-500/20 p-8 z-10">
        {!roomSetupExpanded ? (
          <div>
            <p className="text-lg text-purple-200 mb-6 text-center font-semibold">
              Ready to groooooove? 🕺
            </p>
            <div className="flex gap-4 mt-4">
              <button
                onClick={() => goToSoloGame()}
                className='flex-1 aspect-square rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-4 py-4 font-semibold shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105 flex flex-col items-center justify-center'
              >
                <span className="text-4xl mb-2">🔭</span>
                <span>Single Player</span>
              </button>
              <button
                onClick={() => setRoomSetupExpanded(true)}
                className='flex-1 aspect-square rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 py-4 font-semibold shadow-lg shadow-cyan-500/50 transition-all duration-300 hover:scale-105 flex flex-col items-center justify-center'
              >
                <span className="text-4xl mb-2">🚀</span>
                <span>Multi Player</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={checkRoom} className="mt-2 space-y-4">
            <div className='flex flex-col gap-4'>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  Let's Get Groovy!
                </h2>
                <p className="text-sm text-purple-200 mt-1">Setup your Groover Name and Nightclub ID</p>
                <p className='text-sm text-pink-400 mt-2 font-medium'>{ error }</p>
              </div>
              <div>
                <label className="block text-sm mb-2 text-purple-200 font-medium">Groover Name 🕺</label>
                <input
                  className="w-full rounded-lg glass px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-purple-300/50 transition-all"
                  value={player}
                  onChange={(e) => setPlayer(e.target.value)}
                  placeholder="Your disco name"
                  />
              </div>
              <div>
                <label className="block text-sm mb-2 text-purple-200 font-medium">Nightclub ID 🪩</label>
                <input
                  className="w-full rounded-lg glass px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-purple-300/50 transition-all"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="Enter Nightclub name"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 px-6 py-3 font-semibold shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105"
              >
                Join / Create Game
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRoomSetupExpanded(false)}
              className='text-sm text-purple-300 hover:text-purple-100 hover:underline transition-colors'
            >
              ← Go back to home
            </button>
          </form>
        )}
      </div>
    </div>
  );
}


