import { useLocation } from 'react-router-dom';
import { Room } from '../../shared/DTO';
import { socket } from '../socket';
import { useEffect, useState } from 'react';

type LobbyPageProps = {
    username: string,
    roomId: string
}

export default function LobbyPage() {    
    const location = useLocation();
    const { roomId, username }: LobbyPageProps = location.state;
    const [isAdmin, setIsAdmin] = useState(false);
    const [playersUsernames, setPlayersUsernames] = useState<string[]>([]);

    useEffect(() => {
    // Emit once when the component mounts
    socket.emit('roomJoin', { roomId, username });

    // Listen for updates from the server
    socket.on('roomJoin', (room: Room) => {
      console.log('Room joined:', room);
      if (room.host === socket.id)
        setIsAdmin(true);
      setPlayersUsernames(room.playersUsernames);
    });

    // Cleanup listener when unmounting
    return () => {
      socket.off('roomJoin');
    };
    }, [roomId, username]);

    // navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`);

    return (
        <div className='w-full h-screen flex justify-center items-center'>
            <div className='bg-slate-800 rounded-lg shadow p-6'>
                <h1 className="text-2xl font-semibold">Lobby</h1>
                <div className='mt-4 flex flex-col gap-4'>
                    { playersUsernames.map((player:any, index:number) => {
                        if (player === username)
                            return (<div key={index} className='text-green-300'>{player}</div>)
                        else
                            return (<div key={index}>{player}</div>)
                    })}
                </div>
                { isAdmin &&
                    <button
                    type="submit"
                    className="w-full rounded bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
                    >Start Game</button>
                }
            </div>
        </div>
    )
}