## FRONTEND :

#### PROGRESSION STEPS

1/ I can play a game alone

2 / I can connect join a game room

3 / I can connect in a game room with another player

4 / I can use socket.io bidirectionnal connexion with the server for one singleplayer game

5 / I can play a match with another player

#### USER JOURNEY

1 / login page, username input

2 / home page, 2 buttons : single vs multi

3.1 / click on single -> Single player game room
3.2 / click on multi multi, 2 buttons : join vs create

4.1 / click on join -> Game code input
4.2 / click on create -> Game room (I can rename the room, see joined player, kick joinded player and start the game)

5.1 / Single -> Classic tetris gameplay
5.2 / Multi -> Specific multi rules, when you loose, display screen of remaining player.
once only 1 player remaining, Winner message and display of all the losing player last frame. 2 Buttons: Home Page or Game room.

## BACKEND :

#### PROGRESSION STEPS

1 / I can see connected users

2 / I can create game rooms for 1 to 8 players

3 / I can use socket.io bidirectionnal connexion with the server for one singleplayer game

4 / I can manage multiple match at the same time

#### DATA STREAMS

##### FRONT ONLY

🔴 High-Frequency Updates (Real-Time Input)
These are fast-changing events that need to be sent immediately or on a tight loop:

- Player piece movement (left/right/down)
- Rotation
- Hard drop

🔁 Update Strategy:

- Event-driven (on input)

##### FROM FRONT TO BACK

🟡 Medium-Frequency Updates (Game Progression)
These are things that happen every few seconds or when a piece is placed:

- Lines cleared (+ added for multiplayer rules)
- New piece generated
- Board state

🔁 Update Strategy:

- Send when state changes
- Possibly throttle to every 500ms or 1s if needed

🟢 Low-Frequency / Event-Driven Updates
Sent only when a major event occurs:

- Player joined/left gameroom
- Gameroom name change
- Game start
- Game over

🔁 Update Strategy:
Event-based only
