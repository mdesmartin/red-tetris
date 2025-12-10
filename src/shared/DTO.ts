import type { Board } from "../client/game/types.ts";

export class Player {
    username: string;
    socketId: string;

    constructor(username: string, socketId: string) {
        this.username = username;
        this.socketId = socketId;
    }
}

export class Room {
    id: string;
    host: string;
    round: number;
    playersId: string[];
    playersUsernames: Player[];
    inGame: boolean;
    playing: string[];
    hardcoreMode: boolean;

    constructor(id: string, hostId: string, hostUsername: string) {
        this.id = id;
        this.host = hostId;
        this.round = 0;
        this.playersId = [hostId];
        this.playersUsernames = [new Player(hostUsername, hostId)];
        this.inGame = false;
        this.playing = [hostId];
        this.hardcoreMode = false;
    }
}

export interface Spectrum {
  roomId: string,
  playerId: string,
  playerUsername: string,
  board: Board
}

export interface Penalty {
    roomId: string;
    origin: string;
    amount: number;
}

export interface ScoreUpdate {
    roomId: string;
    playerId: string;
    playerUsername: string;
    score: number;
}
