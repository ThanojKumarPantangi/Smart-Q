import React, { useEffect, useRef, useCallback, useState } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./SocketContext";

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(
    io(import.meta.env.VITE_API_URL, {
      withCredentials: true,
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    })
  );

  const [isConnected, setIsConnected] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [lastDisconnectedAt, setLastDisconnectedAt] = useState(null);

  const handleConnect = useCallback(() => {
    setIsConnected(true);
    setIsReconnecting(false);
  }, []);

  const handleDisconnect = useCallback((reason) => {
    setIsConnected(false);

    // avoid popup for manual logout disconnect
    if (reason !== "io client disconnect") {
      setIsReconnecting(true);
      setLastDisconnectedAt(Date.now());
    }
  }, []);

  const handleConnectError = useCallback((err) => {
    console.warn("Socket connect_error:", err?.message || err);
    setIsConnected(false);
    setIsReconnecting(true);
  }, []);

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
      setIsReconnecting(false);
    };
  }, [handleConnect, handleDisconnect, handleConnectError]);

  const connectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    if (!socket.connected) {
      socket.connect();
    }
  }, []);

  const disconnectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    if (socket.connected) {
      socket.disconnect();
    }

    setIsConnected(false);
    setIsReconnecting(false);
  }, []);

  return (
    <SocketContext.Provider
      value={{
        socketRef,
        isConnected,
        isReconnecting,
        lastDisconnectedAt,
        connectSocket,
        disconnectSocket,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};