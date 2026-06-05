/**
 * Manages a single shared Socket.IO connection for the whole app and exposes
 * its live connection status. Using one socket instance avoids reconnect churn
 * when navigating between pages.
 */
import { useEffect, useMemo, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { SERVER_URL } from '../config';

let sharedSocket: Socket | null = null;

export function getSocket(): Socket {
  if (!sharedSocket) {
    sharedSocket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
    });
  }
  return sharedSocket;
}

export interface SocketStatus {
  socket: Socket;
  connected: boolean;
  connectionError: string | null;
}

export function useSocket(): SocketStatus {
  const socket = useMemo(() => getSocket(), []);
  const [connected, setConnected] = useState(socket.connected);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      setConnectionError(null);
    };
    const onDisconnect = () => setConnected(false);
    const onConnectError = (err: Error) => {
      setConnected(false);
      setConnectionError(err.message || 'Unable to reach the server.');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    // Sync immediately in case the socket connected before this effect ran.
    setConnected(socket.connected);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
    };
  }, [socket]);

  return { socket, connected, connectionError };
}
