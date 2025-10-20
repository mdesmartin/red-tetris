import type { Board, TetrominoKind } from "../client/game/types.ts";

export interface Room {
    id: string,
    host: string,
    round: number,
    playersId: string[],
    playersUsernames: string[],
    tetriminos: TetrominoKind[],
    inGame: boolean,
    playing: string[], //List of user id that are not eliminated
}

export interface Spectrum {
  roomId: string,
  playerId: string,
  board: Board
}

export interface Penalty {
    roomId: string,
    origin: string,
    amount: number
}

