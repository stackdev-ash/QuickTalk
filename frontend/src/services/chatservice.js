import io from 'socket.io-client';
import useuserstore from '../store/useuserstore';

let socket = null;

export const initializeSocket = () => {
  if (socket) {
    return socket;
  }

  const user = useuserstore.getState().user;
  const BACKEND_URL = import.meta.env.VITE_API_URL;

  socket = io(BACKEND_URL, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
  })

  //connection events
  socket.on('connect', () => {
    console.log('socket connected', socket.id)
    socket.emit('user_connected', user._id) // Fixed: changed from 'user connected' to 'user_connected'
  })

  socket.on('connect-error', (error) => {
    console.error('socket connection error')
  })

  //disconnected event
  socket.on('disconnect', (reason) => {
    console.log('socket disconnected', reason)
  })

  return socket;
}

export const getsocket = () => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
}

export const disconnectsocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}