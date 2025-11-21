import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

const PLAYER_NAMES = [
  'Tony Manero',
  'Donna Summer',
  'John Travolta',
  'Bee Gees',
  'Diana Ross',
  'Gloria Gaynor',
  'Chic',
  'Village People',
  'Earth Wind Fire',
  'KC Sunshine',
  'Sister Sledge',
  'Chaka Khan',
  'Barry White',
  'Sylvester',
  'Grace Jones',
  'Nile Rodgers',
  'Thelma Houston',
  'Patrick Hernandez',
  'Anita Ward',
  'Lipps Inc',
];

const ROOM_NAMES = [
  'Studio54',
  'Paradise Garage',
  'CBGB',
  'The Loft',
  'The Warehouse',
  'Ministry Sound',
  'Berghain',
  'Fabric',
  'Space Ibiza',
  'Pacha',
  'Electric Circus',
  'The Hacienda',
  'Danceteria',
  'Area',
  'The Roxy',
  'Xenon',
  'Funhouse',
  'The Saint',
  'Flamingo',
  'The Gallery',
];

const getRandomItem = (arr: string[]): string => {
  return arr[Math.floor(Math.random() * arr.length)];
};

export default function HomePage() {
  const navigate = useNavigate();
  
  const [player, setPlayer] = useState(() => getRandomItem(PLAYER_NAMES));
  const [room, setRoom] = useState(() => getRandomItem(ROOM_NAMES));
  const [error, setError] = useState('');
  const triedNames = useRef<Set<string>>(new Set());

  useEffect(() => {
    triedNames.current.add(player);
  }, []);

  useEffect(() => {
    const handleCanJoin = () => {
      navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`, {state: { roomChecked: true }});
    };

    const handleCannotJoin = (message: string) => {
      setError(message);
      
      if (message.includes('username')) {
        const availableNames = PLAYER_NAMES.filter(name => !triedNames.current.has(name));
        
        if (availableNames.length > 0) {
          const newName = getRandomItem(availableNames);
          setPlayer(newName);
          triedNames.current.add(newName);
        }
      }
    };

    socket.on('canJoin', handleCanJoin);
    socket.on('cannotJoin', handleCannotJoin);

    return () => {
      socket.off('canJoin', handleCanJoin);
      socket.off('cannotJoin', handleCannotJoin);
    };
  }, [room, player, navigate]);

  const checkRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !player) {
      setError('Both the room id and username are mandatory')
      return;
    }
    socket.emit('checkRoom', { roomId: room, username: player });
  };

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
          </form>
      </div>
    </div>
  );
}


