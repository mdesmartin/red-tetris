import { Server } from 'socket.io';
import { getRandomPieceArray } from './utils.ts';
import type { Room, Spectrum, Penalty, ScoreUpdate } from '../shared/DTO.ts';
import type { TetrominoKind } from '../client/game/types.ts';

type Player = {
  id: string, 
  username: string,
  currentRoom: string,
  tetrominoIndex: number,
  score: number
}

type JoinRoomInput = {
  roomId: string, 
  username: string
}

type KickFromRoomInput = {
  kickedPlayer: string, 
  roomId: string
}

type GameStartInput = {
  roomId: string,
  soloGame: boolean
}

// WebSocket setup
export function setSocks(io: Server) {

  let rooms: { [id: string]: Room } = {};
  let players: { [id: string]: Player } = {}
  let tetrominos: { [roomId: string]: TetrominoKind[]} = {}
 
  io.on('connection', (socket: any) => {
    console.log('🟢 New client connected:', socket.id);


    /// TESTING
    socket.on('message', (msg: string) => {
      console.log('📨 Message received:', msg);
      socket.emit('message', `Server received: ${msg}`);
    });


    /// LOBBY

    //WHEN A PLAYER IS JOINING OR CREATING A ROOM
    //CHECK TO SEE IF THERE IS NO PLAYER WITH THE SAME USERNAME IF THE ROOM EXISTS

    socket.on('checkRoom', ({ roomId, username }: JoinRoomInput) => {
      let room = rooms[roomId];
      if (room && (room.playersUsernames.some(player => player.username === username) || room.playersId.length >= 4)) {
        if(room.playersId.length >= 4)
          socket.emit('cannotJoin', "The room is full");
        else if (room.playersUsernames.some(player => player.username === username))
          socket.emit('cannotJoin', "There already is a player with this username in the room");
      }
      else
        socket.emit('canJoin');
    })

    // WHEN A PLAYER IS JOINING OR CREATING A ROOM,
    // THE RETURNED DATA HELPS DISPLAYING THE ROOM HUB PAGE
    socket.on('roomJoin', ({ roomId, username }: JoinRoomInput) => {
      let room = rooms[roomId];
      if (!room) {
          room = {
              id : roomId,
              round: 0,
              host: socket.id,
              inGame: false,
              playersUsernames: [{username, socketId: socket.id}],
              playersId: [socket.id],
              playing: [socket.id],
              hardcoreMode: false
          }
          rooms[roomId] = room;
          tetrominos[roomId] = getRandomPieceArray();
          players[socket.id] = { id: socket.id, currentRoom: roomId, username: username, tetrominoIndex: 0, score: 0}
      }
      else {
        if(!room.playersId.includes(socket.id)) {
          room.playersId.push(socket.id)
          room.playing.push(socket.id)
          room.playersUsernames.push({username, socketId: socket.id})
          players[socket.id] = { id: socket.id, currentRoom: roomId, username: username, tetrominoIndex: 0, score: 0}
        }
      }
      for (let player of rooms[room.id].playersId) {
        io.to(player).emit('roomJoin', room);
      }
    });

    socket.on('leaveRoom', ({ roomId, username }: JoinRoomInput) => {
      console.log("Player leaving room:", roomId, "Player:", username);
      let room = rooms[roomId];
      if (room) {
        console.log("WE HERE");
        room.playersId = room.playersId.filter(e => e !== socket.id)
        room.playersUsernames = room.playersUsernames.filter(e => e.username !== username)
        room.playing = room.playing.filter(e => e !== socket.id)
        if (rooms[roomId].host === socket.id) {
          if (rooms[roomId].playersId.length === 0) {
            console.log("We HERE");
            delete rooms[roomId]
            delete players[socket.id]
            return;
          }
          else
            rooms[roomId].host = rooms[roomId].playersId[0];
        }
        for (let player of rooms[roomId].playersId) {
          io.to(player).emit('roomJoin', room);
        }
      }
      delete players[socket.id]
    })

    socket.on('kick', ({ kickedPlayer, roomId }: KickFromRoomInput) => {
      let room = rooms[roomId];
      if (room) {
        room.playersId = room.playersId.filter(e => e !== kickedPlayer)
        room.playersUsernames = room.playersUsernames.filter(e => e.socketId !== kickedPlayer)
        room.playing = room.playing.filter(e => e !== kickedPlayer)
        for (let player of room.playersId) {
          io.to(player).emit('roomJoin', room);
        }
        io.to(kickedPlayer).emit('kicked');roomId
      }
      delete players[kickedPlayer]
    })

    // WHEN THE HOST TOGGLES HARDCORE MODE
    socket.on('toggleHardcoreMode', (roomId: string) => {
      let room = rooms[roomId];
      if (room && room.host === socket.id) {
        room.hardcoreMode = !room.hardcoreMode;
        for (let player of room.playersId) {
          io.to(player).emit('roomJoin', room);
        }
      }
    })

    // WHEN THE ROOM HOST CLICKS ON THE START GAME BUTTON
    // A "GAMESTART" EVENT IS SENT TO ALL PLAYERS WITH THE TETRIMINO LIST
    socket.on('gameStart', ({ roomId, soloGame }: GameStartInput) => {
      rooms[roomId].inGame = true;
      for(let player of rooms[roomId].playersId) {
          io.to(player).emit('gameStart', { 
            firstTetromino: tetrominos[roomId][0],
            hardcoreMode: rooms[roomId].hardcoreMode,
            soloGame: soloGame
          })
          players[player].tetrominoIndex = 1;
      }
    })

    // GAMEPLAY

    // WHEN A TETRIMINO IS PLACED
    // A SPECTRUM OF IS BOARD IS SENT TO EVERY OTHER PLAYER
    socket.on('spectrum', (spectrum: Spectrum)=> {
      if (rooms[spectrum.roomId]) {
        for(let player of rooms[spectrum.roomId].playersId) {
            if (player !== socket.id)
                io.to(player).emit('spectrum', { ...spectrum, playerUsername: players[socket.id].username })
            else {
              if (players[player].tetrominoIndex >= tetrominos[spectrum.roomId].length) {
                tetrominos[spectrum.roomId].push(...getRandomPieceArray())
              }
              const nextTetromino = tetrominos[spectrum.roomId][players[player].tetrominoIndex];
              socket.emit('tetronimo', nextTetromino)
              players[player].tetrominoIndex++;
            }
        }
      }
    })

    // WHEN A PLAYER CLEARS A LINE
    // A PENALTY EVENT IS SEND TO THE OTHER PLAYERS OF THE ROOM
    socket.on('lineClear', (penalty: Penalty) => {
      for(let player of rooms[penalty.roomId].playersId) {
          if (player !== socket.id) {
              io.to(player).emit('penalty', penalty)
          }
      }
    })

    // WHEN A PLAYER'S SCORE CHANGES
    // A SCORE UPDATE IS SENT TO ALL PLAYERS IN THE ROOM
    socket.on('scoreUpdate', (scoreUpdate: ScoreUpdate) => {
      if (rooms[scoreUpdate.roomId]) {
        // Update the player's score on the server
        if (players[socket.id]) {
          players[socket.id].score = scoreUpdate.score;
        }
        for(let player of rooms[scoreUpdate.roomId].playersId) {
            io.to(player).emit('scoreUpdate', { 
              ...scoreUpdate, 
              playerUsername: players[socket.id].username 
            })
        }
      }
    })

    // GAME END

    // WHEN A PLAYER LOSES
    // IF THERE IS ONLY ONE PLAYER LEFT PLAYING,
    // A 'GAMEOVER' EVENT IS SENT TO EVERY PLAYER WITH ALL FINAL SCORES
    socket.on('playerLoss', (roomId: string) => {
      rooms[roomId].playing = rooms[roomId].playing.filter(e => e !== socket.id)
      if (rooms[roomId].playing.length === 1) {
        // Collect all final scores
        const finalScores = rooms[roomId].playersId.map(playerId => ({
          playerId: playerId,
          playerUsername: players[playerId]?.username || 'Unknown',
          score: players[playerId]?.score || 0
        }));
        
        for(let player of rooms[roomId].playersId) {
            io.to(player).emit('gameOver', {
              winnerId: rooms[roomId].playing[0],
              finalScores: finalScores
            })
        }
        delete rooms[roomId];
      }
    })

    socket.on('disconnect', () => {
      console.log('🔴 Client disconnected:', socket.id);
      for(let roomId in rooms) {
        if (rooms[roomId].playersId.includes(socket.id)) {
          rooms[roomId].playersId = rooms[roomId].playersId.filter(e => e !== socket.id);
          rooms[roomId].playing = rooms[roomId].playing.filter(e => e !== socket.id);
          if (rooms[roomId].inGame && rooms[roomId].playing.length === 1) {
              // Collect all final scores
              const finalScores = rooms[roomId].playersId.map(playerId => ({
                playerId: playerId,
                playerUsername: players[playerId]?.username || 'Unknown',
                score: players[playerId]?.score || 0
              }));
              
              for(let player of rooms[roomId].playersId) {
                  io.to(player).emit('gameOver', {
                    winnerId: rooms[roomId].playing[0],
                    finalScores: finalScores
                  })
              }
              delete players[socket.id];
              for (let player of rooms[roomId].playersId) {
                delete players[player];
              }
              delete rooms[roomId];
              return ;
          }
          rooms[roomId].playersUsernames = rooms[roomId].playersUsernames.filter(e => e.username !== players[socket.id].username);
          if (rooms[roomId].host === socket.id) {
            if (rooms[roomId].playersId.length === 0) {
              delete rooms[roomId]
              delete players[socket.id]
              return ;
            }
            else
              rooms[roomId].host = rooms[roomId].playersId[0];
          }
          for(let player of rooms[roomId].playersId) 
            io.to(player).emit('roomJoin', rooms[roomId])
        }
      }
      delete players[socket.id]
    });
  });
}
