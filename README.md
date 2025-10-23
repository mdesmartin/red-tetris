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

| Action                                  | Code                                 | Sends To          |
| --------------------------------------- | ------------------------------------ | ----------------- |
| Send to **everyone** (including sender) | `io.emit(event, data)`               | All sockets       |
| Send to **everyone else**               | `socket.broadcast.emit(event, data)` | All except sender |
| Send to **a specific socket**           | `io.to(socketId).emit(event, data)`  | That socket       |
| Send **to the sender itself**           | `socket.emit(event, data)`           | Only sender       |


**socket.emit**
**Data send to backend**

1. 'roomJoin'
   object to send -> roomId:string

2. 'gameStart'
   object to send -> roomId:string

3. 'spectrum'
   object to send -> spectrum: Spectrum

4. 'lineClear'
   object to send -> penalty: Penalty

5. 'playerLoss'
   object to send -> roomId:string

**socket.on**
**Data received from backend**

1. 'roomJoin'
   data received -> room:Room

2. 'gameStart'
   data received -> tetriminos: TetrominoKind[]

3. 'spectrum'
   data received -> spectrum: Spectrum

4. 'tetronimo'
   data received -> tetronimo: TetronimoKind

4. 'penalty'
   data received -> penalty: Penalty

5. 'gameOver'
   data received -> winnerId: string
