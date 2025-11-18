import { io } from 'socket.io-client'

const socketUrl = import.meta.env.DEV 
  ? `http://${window.location.hostname}:3001`
  : window.location.origin;

console.log('🔌 Attempting to connect to:', socketUrl);

export const socket = io(socketUrl, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  timeout: 10000,
});

socket.on('connect', () => {
  console.log('✅ Socket connected successfully!', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('❌ Socket connection error:', error.message);
  console.error('   Server URL:', socketUrl);
  console.error('   Make sure the backend server is running on port 3001');
});

socket.on('disconnect', (reason) => {
  console.warn('🔌 Socket disconnected:', reason);
});

socket.on('reconnect_attempt', (attemptNumber) => {
  console.log(`🔄 Reconnection attempt ${attemptNumber}...`);
});

socket.on('reconnect_failed', () => {
  console.error('❌ Failed to reconnect to server after multiple attempts');
});