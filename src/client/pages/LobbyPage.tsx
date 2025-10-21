import { useParams } from 'react-router-dom';
import { Room } from '../../shared/DTO';
import { socket } from '../socket';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { TetrominoKind } from '../game/types';

type RouteParams = {
  roomId: string;
  username: string;
};

export default function LobbyPage() {   
    const navigate = useNavigate(); 
    const { roomId, username } = useParams<RouteParams>();
    const [isAdmin, setIsAdmin] = useState(false);
    const [error, setError] = useState("");
    const [playersUsernames, setPlayersUsernames] = useState<string[]>([]);

    useEffect(() => {
        socket.emit('roomJoin', { roomId, username });

        socket.on('roomJoin', (room: Room) => {
        console.log('Room joined:', room);
        if (room.host === socket.id)
            setIsAdmin(true);
        setPlayersUsernames(room.playersUsernames);
        });

        socket.on('gameStart', (tetromino: TetrominoKind) => {
            navigate("/game", {state: {room: roomId, player: username, firstTetromino: tetromino}});
        })

        return () => {
            socket.off('roomJoin');
        };
    }, [roomId, username]);

    const leaveRoom = () => {
        socket.emit('leaveRoom', { roomId, username })
        navigate("/")
    }

    const startGame = () => {
        if (playersUsernames.length < 2) {
            setError("Cannot start a multiplayer game with 1 player")
            return;
        }
        socket.emit('gameStart', roomId);
    }



    return (
        <div className='w-full h-screen flex justify-center items-center'>
            <div className='w-full bg-slate-800 max-w-md rounded-lg shadow p-6'>
                <h1 className="text-2xl font-semibold">Lobby</h1>
                <div className='w-full mt-4 flex flex-col border-2 rounded-2xl border-slate-500 items-center'>
                    { playersUsernames.map((player:any, index:number) => {
                        if (player === username)
                            return (<div key={index} className='text-green-300 p-1'>{player}</div>)
                        else
                            return (<div key={index} className='p-1'>{player}</div>)
                    })}
                </div>
                <p className='text-sm text-red-400 mt-2'>{ error }</p>
                <div className='w-full'>
                    { isAdmin &&
                        <button
                            onClick={() => startGame()}
                            className="w-full rounded bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
                        >Start Game</button>
                    }
                    <button
                        onClick={() => leaveRoom()}
                        className="w-full rounded bg-red-500 hover:bg-red-600 px-4 mt-4 py-2 font-medium"
                    >Leave Room</button>
                </div>
            </div>
        </div>
    )
}