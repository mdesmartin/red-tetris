enum pieceType {
    I, 
    O,
    T,
    L,
    J,
    Z,
    S
}

enum eventType {
    Penalty,
    GameStart,
    GameOver,
    PieceMove,
    PiecePlacement
}

export interface Player {
    username: string
}

export interface Piece {
    type: pieceType,
    orientation: number //0 for original, ranging from 0 to 3
}

export interface Game {
    id: string,
    players: Player[],
    winner: Player,
}

export interface Event {
    gameId: string,
    type: eventType,
    winner?: Player,
    column?: number, //Ranging from 0 to 9
    rotation?: number, // 1 or -1 
    coordinates: string //TBD by front requirements
}