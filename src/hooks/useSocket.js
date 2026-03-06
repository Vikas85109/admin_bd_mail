import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:4000';

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000
    });

    socketRef.current.on('connect', () => setConnected(true));
    socketRef.current.on('disconnect', () => setConnected(false));

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const joinAccount = useCallback((accountId) => {
    socketRef.current?.emit('join-account', accountId);
  }, []);

  const leaveAccount = useCallback((accountId) => {
    socketRef.current?.emit('leave-account', accountId);
  }, []);

  const joinDashboard = useCallback(() => {
    socketRef.current?.emit('join-dashboard');
  }, []);

  const onNewEmail = useCallback((callback) => {
    socketRef.current?.on('new-email', callback);
    return () => socketRef.current?.off('new-email', callback);
  }, []);

  const onSyncStatus = useCallback((callback) => {
    socketRef.current?.on('sync-status', callback);
    return () => socketRef.current?.off('sync-status', callback);
  }, []);

  return {
    socket: socketRef.current,
    connected,
    joinAccount,
    leaveAccount,
    joinDashboard,
    onNewEmail,
    onSyncStatus
  };
}
