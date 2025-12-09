# Red Tetris

![Licence](https://img.shields.io/badge/licence-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-22.x-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.8.x-blue.svg)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
  - [Prerequisites](#prerequisites)
  - [Installing NVM](#installing-nvm)
  - [Installing Node.js 22](#installing-nodejs-22)
  - [Project Setup](#project-setup)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Technical Specifications](#technical-specifications)
  - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
  - [Socket Events](#socket-events)
- [Technologies](#technologies)
- [Scripts](#scripts)
- [Contribution](#contribution)
- [License](#license)
- [Contact](#contact)

## Overview

**Red Tetris** (Cosmic Disco Tetris) is a real-time multiplayer Tetris game that allows multiple players to compete in the same room. Built with modern web technologies, it features a beautiful space-themed UI with 3D elements and real-time synchronization between players using WebSockets.

## Features

- **Real-Time Multiplayer:** Compete with multiple players in the same room with synchronized gameplay.
- **Spectator Mode:** Watch opponents' boards in real-time to track their progress.
- **Penalty System:** Clear multiple lines to send penalties to opponents.
- **Modern UI:** Beautiful space-themed interface with 3D disco ball element.
- **Room Management:** Create or join game rooms with unique identifiers.
- **Real-Time Synchronization:** All game states are synchronized across players using Socket.io.
- **Comprehensive Testing:** Full test coverage for both client and server components.
- **TypeScript:** Fully typed codebase for enhanced developer experience and code reliability.

## Architecture

```
red-tetris/
├── public/
│   ├── cosmicDiscoTetris.png
│   └── discoball.glb
├── src/
│   ├── client/
│   │   ├── __tests__/
│   │   ├── components/
│   │   │   ├── game/
│   │   │   │   ├── GameBoard.tsx
│   │   │   │   ├── GameOverlay.tsx
│   │   │   │   ├── OpponentsList.tsx
│   │   │   │   └── ScoreboardModal.tsx
│   │   │   └── SpaceBackground.tsx
│   │   ├── game/
│   │   │   ├── boardToCells.ts
│   │   │   ├── constants.ts
│   │   │   ├── reducer.ts
│   │   │   ├── rules.ts
│   │   │   ├── spawn.ts
│   │   │   └── types.ts
│   │   ├── hooks/
│   │   │   ├── useGameAcceleration.ts
│   │   │   ├── useGameSocket.ts
│   │   │   ├── useGameTicker.ts
│   │   │   └── useKeyboard.ts
│   │   ├── pages/
│   │   │   ├── GamePage.tsx
│   │   │   ├── HomePage.tsx
│   │   │   └── LobbyPage.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── socket.ts
│   ├── server/
│   │   ├── __tests__/
│   │   ├── index.ts
│   │   ├── sockets.ts
│   │   └── utils.ts
│   └── shared/
│       └── DTO.ts
├── jest.config.client.ts
├── jest.config.server.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Installation

### Prerequisites

- **Git:** [Download Git](https://git-scm.com/)
- **NVM (Node Version Manager):** Required to install and manage Node.js versions
- **Node.js 22.x:** Installed via NVM (instructions below)

### Installing NVM

NVM (Node Version Manager) allows you to install and switch between different Node.js versions easily. This project requires Node.js 22.

#### On macOS/Linux:

**1. Download and install NVM:**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
```

Or using wget:

```bash
wget -qO- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
```

**2. Restart your terminal or run:**

```bash
source ~/.bashrc  # or ~/.zshrc depending on your shell
```

**3. Verify NVM installation:**

```bash
nvm --version
```

#### On Windows:

**1. Download nvm-windows:**

Visit [nvm-windows releases](https://github.com/coreybutler/nvm-windows/releases) and download the latest `nvm-setup.exe`.

**2. Run the installer and follow the installation wizard.**

**3. Verify NVM installation:**

Open a new Command Prompt or PowerShell and run:

```bash
nvm version
```

### Installing Node.js 22

Once NVM is installed, you can install Node.js 22:

**1. Install Node.js 22:**

```bash
nvm install 22
```

**2. Use Node.js 22:**

```bash
nvm use 22
```

**3. Verify Node.js installation:**

```bash
node --version  # Should output v22.x.x
npm --version   # Should output 10.x.x or higher
```

### Project Setup

**1. Clone the Repository**

```bash
git clone https://github.com/yourusername/red-tetris.git
cd red-tetris
```

**2. Install Dependencies**

```bash
npm install
```

**3. Start the Development Server**

```bash
npm run dev
```

This will start both the frontend (Vite) and backend (Express) servers concurrently.

**5. Access the Application**

Open your web browser and navigate to:
- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:3000`

## Usage

**1. Create or Join a Room**

- Enter your player name on the home page
- Create a new room or join an existing one using the room ID

**2. Game Lobby**

- Wait for other players to join
- The room host can start the game when ready

**3. Playing the Game**

- **Arrow Keys:**
  - `←` / `→` : Move piece left/right
  - `↓` : Soft drop (accelerate)
  - `↑` : Rotate piece
  - `Space` : Hard drop
- Clear lines to score points
- Clear multiple lines at once to send penalties to opponents
- Watch opponent boards on the right side

**4. Game Over**

- The game ends when only one player remains
- View the final scoreboard to see rankings
- Return to lobby for another round

## Project Structure

- **public/**: Static assets (images, 3D models)
- **src/client/**: Frontend React application
  - **components/**: Reusable React components
  - **game/**: Game logic and state management
  - **hooks/**: Custom React hooks
  - **pages/**: Main application pages
- **src/server/**: Backend Express server
  - **sockets.ts**: Socket.io event handlers
  - **utils.ts**: Server utility functions
- **src/shared/**: Shared types and DTOs between client and server
- **coverage/**: Test coverage reports

## Technical Specifications

### Data Transfer Objects (DTOs)

#### Room

```typescript
interface Room {
  id: string;
  host: string;
  round: number;
  playersId: string[];
  tetriminos: TetrominoKind[];
  inGame: boolean;
  playing: string[]; // List of user IDs that are not eliminated
}
```

#### Spectrum

```typescript
interface Spectrum {
  roomId: string;
  playerId: string;
  board: Board;
}
```

#### Penalty

```typescript
interface Penalty {
  roomId: string;
  origin: string;
  amount: number;
}
```

#### Types

```typescript
type TetrominoKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
type Cell = 0 | TetrominoKind;
type Board = Cell[][];
```

### Socket Events

#### Client → Server (socket.emit)

| Event         | Payload                   | Description                              |
|---------------|---------------------------|------------------------------------------|
| `roomJoin`    | `{ roomId: string }`      | Join a specific room                     |
| `gameStart`   | `{ roomId: string }`      | Start the game (host only)               |
| `spectrum`    | `{ spectrum: Spectrum }`  | Send board state to other players        |
| `lineClear`   | `{ penalty: Penalty }`    | Send penalty after clearing lines        |
| `playerLoss`  | `{ roomId: string }`      | Notify server of player elimination      |

#### Server → Client (socket.on)

| Event         | Payload                        | Description                              |
|---------------|--------------------------------|------------------------------------------|
| `roomJoin`    | `{ room: Room }`               | Receive room information after joining   |
| `gameStart`   | `{ tetriminos: TetrominoKind[] }` | Receive initial tetrimino sequence    |
| `spectrum`    | `{ spectrum: Spectrum }`       | Receive opponent board state             |
| `tetromino`   | `{ tetromino: TetrominoKind }` | Receive next tetromino piece             |
| `penalty`     | `{ penalty: Penalty }`         | Receive penalty lines from opponent      |
| `gameOver`    | `{ winnerId: string }`         | Receive game over notification           |

#### Socket.io Broadcasting Methods

| Action                                  | Code                                 | Sends To          |
|-----------------------------------------|--------------------------------------|-------------------|
| Send to **everyone** (including sender) | `io.emit(event, data)`               | All sockets       |
| Send to **everyone else**               | `socket.broadcast.emit(event, data)` | All except sender |
| Send to **a specific socket**           | `io.to(socketId).emit(event, data)`  | That socket       |
| Send **to the sender itself**           | `socket.emit(event, data)`           | Only sender       |

## Technologies

- **Node.js 22.x**: JavaScript runtime environment
- **TypeScript 5.8**: Typed superset of JavaScript
- **React 19**: Frontend UI library
- **Vite 7**: Fast build tool and development server
- **Express 5**: Backend web framework
- **Socket.io 4**: Real-time bidirectional event-based communication
- **Tailwind CSS 4**: Utility-first CSS framework
- **Jest 30**: Testing framework
- **React Testing Library**: Testing utilities for React components

## Scripts

```bash
# Development
npm run dev          # Start both frontend and backend in dev mode
npm run dev:server   # Start only the backend server

# Building
npm run build        # Build for production

# Testing
npm test             # Run all tests
npm run test:client  # Run client tests only
npm run test:server  # Run server tests only

# Coverage
npm run coverage        # Generate coverage for all tests
npm run coverage:client # Generate coverage for client tests
npm run coverage:server # Generate coverage for server tests
```

## Contribution

Contributions are welcome! Please follow these steps:

1. **Fork the Repository**

2. **Create a Feature Branch**

```bash
git checkout -b feature/yourFeature
```

3. **Commit Your Changes**

```bash
git commit -m "Add your feature"
```

4. **Push the Branch**

```bash
git push origin feature/yourFeature
```

5. **Open a Pull Request**

Ensure that your code adheres to project standards and includes appropriate tests.

## License

This project is licensed under the MIT License.

