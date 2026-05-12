import React, { useEffect, useRef, useCallback, useState } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./SocketContext";

export const SocketProvider = ({ children }) => {
  /* ================================
     CREATE SOCKET IMMEDIATELY
  ================================= */

  const socketRef = useRef(
    io(import.meta.env.VITE_API_URL, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    })
  );

  const [isConnected, setIsConnected] = useState(false);

  /* ================================
     SOCKET EVENT HANDLERS
  ================================= */

  const handleConnect = useCallback(() => {
    setIsConnected(true);
  }, []);

  const handleDisconnect = useCallback(() => {
    setIsConnected(false);
  }, []);

  const handleConnectError = useCallback((err) => {
    console.warn("Socket connect_error:", err?.message || err);
  }, []);

  /* ================================
     ATTACH EVENTS
  ================================= */

  useEffect(() => {
    const socket = socketRef.current;

    if (!socket) return;

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
      setIsConnected(false);
    };
  }, [handleConnect, handleDisconnect, handleConnectError]);

  /* ================================
     CONNECT FUNCTION
  ================================= */

  const connectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    if (!socket.connected) {
      socket.connect();
    }
  }, []);

  /* ================================
     DISCONNECT FUNCTION
  ================================= */

  const disconnectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    if (socket.connected) {
      socket.disconnect();
    }

    setIsConnected(false);
  }, []);

  /* ================================
     CONTEXT PROVIDER
  ================================= */

  return (
    <SocketContext.Provider
      value={{
        socketRef,
        isConnected,
        connectSocket,
        disconnectSocket,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};