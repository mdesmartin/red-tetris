// src/server/index.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { setSocks } from './sockets.ts';


const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});
const PORT = 3001;

const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

// WebSocket setup
setSocks(io);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
