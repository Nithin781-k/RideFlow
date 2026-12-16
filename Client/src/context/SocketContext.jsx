import { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { SocketContext } from './socketContextInstance';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../services/api';

function resolveSocketOrigin() {
  return API_BASE_URL.replace(/\/api\/?$/, '');
}

export function SocketProvider({ children }) {
  const { isAuthenticated, sessionEpoch } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [socketError, setSocketError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    const origin = resolveSocketOrigin();
    const client = io(origin, {
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
    });

    client.on('connect', () => {
      setSocket(client);
      setConnected(true);
      setSocketError('');
    });

    client.on('disconnect', () => {
      setConnected(false);
    });

    client.on('connect_error', (err) => {
      setConnected(false);
      setSocketError(err?.message || 'Real-time connection unavailable; using polling fallback.');
    });

    client.on('ride:error', (payload) => {
      if (payload?.message) {
        setSocketError(payload.message);
      }
    });

    return () => {
      client.removeAllListeners();
      client.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [isAuthenticated, sessionEpoch]);

  const joinRideRoom = useCallback(
    (rideId) =>
      new Promise((resolve) => {
        if (!socket || !connected || !rideId) {
          resolve({ success: false, message: 'Socket not connected' });
          return;
        }
        socket.emit('ride:join', { rideId }, (ack) => {
          resolve(ack || { success: true });
        });
      }),
    [socket, connected]
  );

  const leaveRideRoom = useCallback(
    (rideId) => {
      if (!socket || !rideId) return;
      socket.emit('ride:leave', { rideId });
    },
    [socket]
  );

  const emitDriverLocation = useCallback(
    (payload) =>
      new Promise((resolve, reject) => {
        if (!socket || !connected) {
          reject(new Error('Real-time socket not connected'));
          return;
        }
        socket.emit('driver:location:update', payload, (ack) => {
          if (ack?.success) {
            resolve(ack);
          } else {
            reject(new Error(ack?.message || 'Location update failed'));
          }
        });
      }),
    [socket, connected]
  );

  const value = useMemo(
    () => ({
      socket,
      connected,
      socketError,
      joinRideRoom,
      leaveRideRoom,
      emitDriverLocation,
    }),
    [socket, connected, socketError, joinRideRoom, leaveRideRoom, emitDriverLocation]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
