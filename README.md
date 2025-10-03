## DATA STREAMS

### CLIENT PERSPECTIVE

#### DTOs

export interface Room {
id: string,
host: string,
round: number,
playersId: string[],
tetriminos: TetrominoKind[];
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

type TetrominoKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type Cell = 0 | TetrominoKind;

export type Board = Cell[][];

#### SOCKETs

**socket.emit**
**Data send to backend**

1. 'roomjoin'
   object to send -> roomId:string

2. 'gamestart'
   object to send -> roomId:string

3. 'placement'
   object to send -> spectrum: Spectrum

4. 'lineclear'
   object to send -> penalty: Penalty

5. 'playerloss'
   object to send -> roomId:string

**socket.on**
**Data received from backend**

1. 'roomjoin'
   data received -> room:Room

2. 'gamestart'
   data received -> tetriminos: TetrominoKind[]

3. 'spectrum'
   data received -> spectrum: Spectrum

4. 'penalty'
   data received -> penalty: Penalty

5. 'gameover'
   data received -> winnerId: string
