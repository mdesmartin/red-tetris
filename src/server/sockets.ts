import { Server } from 'socket.io';
import { getRandomPieceArray } from './utils.ts';
import type { Room, Spectrum, Penalty } from '../shared/DTO.ts';

// WebSocket setup
export function setSocks(io: Server) {

   let rooms: { [id: string]: Room } = {};


    io.on('connection', (socket: any) => {
      console.log('🟢 New client connected:', socket.id);


      /// TESTING
      socket.on('message', (msg: string) => {
        console.log('📨 Message received:', msg);
        socket.emit('message', `Server received: ${msg}`);
      });


      /// LOBBY

      // WHEN A PLAYER IS JOINING OR CREATING A ROOM,
      // THE RETURNED DATA HELPS DISPLAYING THE ROOM HUB PAGE
      socket.on('roomjoin', (roomId: string) => {
        let room = rooms[roomId];
        if (!room) {
            room = {
                id : roomId,
                round: 0,
                host: socket.id,
                inGame: false,
                playersId: [socket.id],
                tetriminos: [],
                playing: [socket.id]
            }
            rooms[roomId] = room
        }
        else {
            room.playersId.push(socket.id)
            room.playing.push(socket.id)
        }
        socket.emit('roomjoin', room);
        console.log("Joined a room");
        console.log(room)
      });

      // WHEN THE ROOM HOST CLICKS ON THE START GAME BUTTON
      // A "GAMESTART" EVENT IS SENT TO ALL PLAYERS WITH THE TETRIMINO LIST
      socket.on('gamestart', (roomId: string) => {
        if (rooms[roomId].host !== socket.id) {
            socket.emit('error', "Only the room host can start the game");
            console.error('Non-host player tried to start the game in ' + roomId);
        }
        else {
            console.log("WE HERE")
            rooms[roomId].tetriminos = getRandomPieceArray();
            for(let player of rooms[roomId].playersId) {
                console.log("Sending to " + player)
                socket.to(player).emit('gamestart', rooms[roomId].tetriminos)
            }

        }
      })

      // GAMEPLAY

      // WHEN A TETRIMINO IS PLACED
      // A SPECTRUM OF IS BOARD IS SENT TO EVERY OTHER PLAYER
      socket.on('placement', (spectrum: Spectrum)=> {
        for(let player of rooms[spectrum.roomId].playersId) {
            if (player !== socket.id) {
                socket.to(player).emit('spectrum', spectrum)
            }
        }
      })

      // WHEN A PLAYER CLEARS A LINE
      // A PENALTY EVENT IS SEND TO THE OTHER PLAYERS OF THE ROOM
      socket.on('lineclear', (penalty: Penalty) => {
        for(let player of rooms[penalty.roomId].playersId) {
            if (player !== socket.id) {
                socket.to(player).emit('penalty', penalty)
            }
        }
      })

      // GAME END

      // WHEN A PLAYER LOSES
      // IF THERE IS ONLY ONE PLAYER LEFT PLAYING,
      // A 'GAMEOVER' EVENT IS SENT TO EVERY PLAYER
      socket.on('playerloss', (roomId: string) => {
        rooms[roomId].playing.filter(e => e !== socket.id)
        if (rooms[roomId].playing.length === 1) {
            for(let player of rooms[roomId].playersId) {
                socket.to(player).emit('gameover', rooms[roomId].playing[0])
            }
        }
      })

      socket.on('disconnect', () => {
        console.log('🔴 Client disconnected:', socket.id);
      });
    });

}
