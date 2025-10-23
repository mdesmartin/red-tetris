import type { Board } from "../client/game/types.ts";

export interface Room {
    id: string;
    host: string;
    round: number;
    playersId: string[];
    playersUsernames: { username: string; socketId: string }[];
    inGame: boolean;
    playing: string[]; //List of user id that are not eliminated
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
