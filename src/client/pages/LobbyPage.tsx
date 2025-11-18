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
        <div className="w-full h-screen flex justify-center items-center p-4">
            <div className="w-full glass-bright max-w-md rounded-2xl shadow-2xl shadow-purple-500/20 p-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-4">
                    🎮 Game Lobby
                </h1>
                <div className="text-sm text-purple-200 mb-4">
                    Room: <strong className="text-pink-300">{roomId}</strong>
                </div>
                <div className="w-full flex flex-col glass rounded-xl overflow-hidden">
                    {playersUsernames.map((player: any, index: number) => {
                        if (player.username === username)
                            return (
                                <div
                                    key={index}
                                    className="bg-gradient-to-r from-purple-600/40 to-pink-600/40 px-4 py-3 flex items-center gap-2 border-b border-purple-500/20 last:border-b-0"
                                >
                                    <span className="text-cyan-300 font-semibold">{player.username}</span>
                                    <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full font-bold">
                                        YOU
                                    </span>
                                </div>
                            );
                        else
                            return (
                                <div key={index} className="flex flex-row justify-between items-center px-4 py-3 border-b border-purple-500/20 last:border-b-0 hover:bg-purple-500/10 transition-colors">
                                    <div className="text-purple-100">{player.username}</div>
                                    {isAdmin && (
                                        <button
                                            onClick={() =>
                                                kick(player.socketId)
                                            }
                                            className="text-red-400 hover:text-red-300 text-2xl leading-none transition-colors"
                                            title="Kick player"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            );
                    })}
                </div>
                <p className="text-sm text-pink-400 mt-3 font-medium">{error}</p>
                <div className="w-full">
                    {isAdmin && (
                        <>
                            <div className="mt-4 p-4 glass rounded-xl">
                                <label className="flex items-center justify-between cursor-pointer">
                                    <div>
                                        <span className="font-semibold text-purple-100">⚡ Hardcore Mode</span>
                                        <p className="text-xs text-purple-300 mt-1">
                                            Progressive speed increase every 15 seconds
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={hardcoreMode}
                                        onChange={toggleHardcoreMode}
                                        className="w-5 h-5 accent-purple-500 cursor-pointer"
                                    />
                                </label>
                            </div>
                            <button
                                onClick={() => startGame()}
                                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-6 py-3 mt-4 font-semibold shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105"
                            >
                                🚀 Start Game
                            </button>
                        </>
                    )}
                    <button
                        onClick={() => leaveRoom()}
                        className="w-full rounded-xl bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white px-6 py-3 mt-4 font-semibold shadow-lg shadow-red-500/50 transition-all duration-300 hover:scale-105"
                    >
                        🚪 Leave Room
                    </button>
                </div>
            </div>
        </div>
    );
}
