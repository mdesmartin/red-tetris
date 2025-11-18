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
    origin: '*', // Allow connections from any origin on the network
    methods: ['GET', 'POST'],
  },
});
const PORT = 3001;
const HOST = '0.0.0.0'; // Bind to all network interfaces

const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

// WebSocket setup
setSocks(io);

httpServer.listen(PORT, HOST, () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
  console.log(`📡 Network access available - use your local IP address`);
  console.log(`   Example: http://192.168.1.X:${PORT}`);
});
