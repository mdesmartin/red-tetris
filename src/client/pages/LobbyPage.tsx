import { useLocation, useParams } from "react-router-dom";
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
    const [hardcoreMode, setHardcoreMode] = useState(false);

    const location = useLocation();
    const { roomChecked } = location.state || {};

    useEffect(() => {
        if (!roomChecked) {
            socket.emit('checkRoom', { roomId, username });

            socket.on('cannotJoin', (message) => {
                navigate('/');
                alert("Cannot join room: " + message);
                return;
            });

            socket.on('canJoin', () => {
                socket.emit("roomJoin", { roomId, username });
            });
        }
        else {
            socket.emit("roomJoin", { roomId, username });
        }


        socket.on("roomJoin", (room: Room) => {
            console.log("Room joined:", room);
            if (room.host === socket.id) setIsAdmin(true);
            console.log(room.playersUsernames);
            setPlayersUsernames(room.playersUsernames);
            setHardcoreMode(room.hardcoreMode);
        });

        socket.on("gameStart", (data: { firstTetromino: TetrominoKind, hardcoreMode: boolean }) => {
            navigate("/game", {
                state: {
                    room: roomId,
                    player: username,
                    firstTetromino: data.firstTetromino,
                    hardcoreMode: data.hardcoreMode,
                },
            });
        });

        socket.on("kicked", () => {
            navigate("/");
            alert("You've been kicked from " + roomId);
        });
    }, []);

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

    const toggleHardcoreMode = () => {
        socket.emit("toggleHardcoreMode", roomId);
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
                                <div key={index} className="flex flex-row justify-between px-4 py-1">
                                    <div>{player.username}</div>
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
                        <>
                            <div className="mt-4 p-3 bg-pink-100 dark:bg-slate-700 rounded-lg">
                                <label className="flex items-center justify-between cursor-pointer">
                                    <div>
                                        <span className="font-medium">Hardcore Mode</span>
                                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                            Progressive speed increase every 15 seconds
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={hardcoreMode}
                                        onChange={toggleHardcoreMode}
                                        className="w-5 h-5 accent-indigo-500 cursor-pointer"
                                    />
                                </label>
                            </div>
                            <button
                                onClick={() => startGame()}
                                className="w-full rounded text-slate-100 bg-indigo-500 hover:bg-indigo-600 px-4 mt-4 py-2 font-medium"
                            >
                                Start Game
                            </button>
                        </>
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
