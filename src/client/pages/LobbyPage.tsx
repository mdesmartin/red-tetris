import { useParams } from "react-router-dom";
import { Room } from "../../shared/DTO";
import { socket } from "../socket";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { TetrominoKind } from "../game/types";

type RouteParams = {
    roomId: string;
    username: string;
};

type Player = {
    username: string;
    socketId: string;
};

export default function LobbyPage() {
    const navigate = useNavigate();
    const { roomId, username } = useParams<RouteParams>();
    const [isAdmin, setIsAdmin] = useState(false);
    const [error, setError] = useState("");
    const [playersUsernames, setPlayersUsernames] = useState<Player[]>([]);

    useEffect(() => {
        const isReload = (() => {
            try {
                const entries = (performance as any).getEntriesByType?.('navigation') || [];
                if (entries.length) return entries[0].type === 'reload';
                const nav = (performance as any).navigation;
                return nav && nav.type === nav.TYPE_RELOAD;
            } catch {
                return false;
            }
        })();

        const reloadHandled = sessionStorage.getItem('reloadHandled');
        if (isReload && !reloadHandled) {
            sessionStorage.setItem('reloadHandled', '1');
            console.log("Page reloaded, redirecting to home.");
            navigate('/', { replace: true });
            return;
        }

        if (!roomId || !username) return;

        socket.emit('checkRoom', { roomId, username });

        socket.on('cannotJoin', (message) => {
            navigate('/');
            alert("Cannot join room: " + message);
            return;
        });

        socket.on('canJoin', () => {
            socket.emit("roomJoin", { roomId, username });
        });

        socket.on("roomJoin", (room: Room) => {
            console.log("Room joined:", room);
            if (room.host === socket.id) setIsAdmin(true);
            console.log(room.playersUsernames);
            setPlayersUsernames(room.playersUsernames);
        });

        socket.on("gameStart", (tetromino: TetrominoKind) => {
            navigate("/game", {
                state: {
                    room: roomId,
                    player: username,
                    firstTetromino: tetromino,
                },
            });
        });

        socket.on("kicked", () => {
            navigate("/");
            alert("You've been kicked from " + roomId);
        });

        return () => {
            socket.off("roomJoin");
            socket.off("gameStart");
            socket.off("kicked");
        };
    }, [roomId, username, navigate]);

    const leaveRoom = () => {
        socket.emit("leaveRoom", { roomId, username });
        navigate("/");
    };

    const startGame = () => {
        if (playersUsernames.length < 2) {
            setError("Cannot start a multiplayer game with 1 player");
            return;
        }
        socket.emit("gameStart", roomId);
    };

    const kick = (kickedPlayer: string) => {
        socket.emit("kick", { kickedPlayer, roomId });
    };

    return (
        <div className="w-full h-screen flex justify-center items-center">
            <div className="w-full bg-white dark:bg-slate-800 max-w-md rounded-lg shadow p-6">
                <h1 className="text-2xl font-semibold">Lobby</h1>
                <div className="w-full mt-4 flex flex-col border-2 rounded-2xl border-pink-200 dark:border-slate-500">
                    {playersUsernames.map((player: any, index: number) => {
                        if (player.username === username)
                            return (
                                <div
                                    key={index}
                                    className="text-green-400 px-4 py-1"
                                >
                                    {player.username}
                                </div>
                            );
                        else
                            return (
                                <div className="flex flex-row justify-between px-4 py-1">
                                    <div key={index}>{player.username}</div>
                                    {isAdmin && (
                                        <button
                                            onClick={() =>
                                                kick(player.socketId)
                                            }
                                            className="text-red-500"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            );
                    })}
                </div>
                <p className="text-sm text-red-400 mt-2">{error}</p>
                <div className="w-full">
                    {isAdmin && (
                        <button
                            onClick={() => startGame()}
                            className="w-full rounded text-slate-100 bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
                        >
                            Start Game
                        </button>
                    )}
                    <button
                        onClick={() => leaveRoom()}
                        className="w-full rounded text-slate-100 bg-red-500 hover:bg-red-600 px-4 mt-4 py-2 font-medium"
                    >
                        Leave Room
                    </button>
                </div>
            </div>
        </div>
    );
}
