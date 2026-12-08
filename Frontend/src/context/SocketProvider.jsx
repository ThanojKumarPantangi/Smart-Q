import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
} from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./SocketContext";

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const manuallyDisconnected = useRef(false);

  const disconnectPopupTimerRef = useRef(null);
  const reconnectSuccessTimerRef = useRef(null);

  const [status, setStatus] = useState("disconnected");
  const [lastDisconnectedAt, setLastDisconnectedAt] = useState(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  const [showDisconnectPopup, setShowDisconnectPopup] =
    useState(false);

  const [showReconnectSuccessPopup, setShowReconnectSuccessPopup] =
    useState(false);

  const previousStatusRef = useRef("disconnected");

  useEffect(() => {
    previousStatusRef.current = status;
  }, [status]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket"],
      timeout: 10000,

      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
      randomizationFactor: 0.5,
    });

    socketRef.current = socket;

    const onConnect = () => {
      const wasReconnecting =
        previousStatusRef.current === "reconnecting" ||
        previousStatusRef.current === "failed";

      clearTimeout(disconnectPopupTimerRef.current);

      setShowDisconnectPopup(false);

      setStatus("connected");
      setReconnectAttempts(0);

      if (wasReconnecting) {
        setShowReconnectSuccessPopup(true);

        clearTimeout(reconnectSuccessTimerRef.current);

        reconnectSuccessTimerRef.current = setTimeout(() => {
          setShowReconnectSuccessPopup(false);
        }, 4000);
      }
    };

    const onDisconnect = (reason) => {
      setLastDisconnectedAt(Date.now());

      if (manuallyDisconnected.current) {
        setStatus("disconnected");
        setShowDisconnectPopup(false);
        return;
      }

      switch (reason) {
        case "io client disconnect":
          setStatus("disconnected");
          setShowDisconnectPopup(false);
          break;

        default:
          setStatus("reconnecting");

          clearTimeout(disconnectPopupTimerRef.current);

          disconnectPopupTimerRef.current = setTimeout(() => {
            setShowDisconnectPopup(true);
          }, 3000);

          break;
      }
    };

    const onConnectError = (err) => {
      console.warn(
        "Socket connect_error:",
        err?.message || err
      );

      if (!navigator.onLine) {
        setStatus("disconnected");
        return;
      }

      setStatus("reconnecting");
    };

    const onReconnectAttempt = (attempt) => {
      setReconnectAttempts(attempt);
      setStatus("reconnecting");
    };

    const onReconnectFailed = () => {
      setStatus("failed");
    };

    const onOffline = () => {
      setStatus("reconnecting");

      clearTimeout(disconnectPopupTimerRef.current);

      disconnectPopupTimerRef.current = setTimeout(() => {
        setShowDisconnectPopup(true);
      }, 3000);
    };

    const onOnline = () => {
      const currentSocket = socketRef.current;

      if (
        currentSocket &&
        !currentSocket.connected &&
        !manuallyDisconnected.current
      ) {
        setStatus("connecting");
        currentSocket.connect();
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);

    socket.io.on(
      "reconnect_attempt",
      onReconnectAttempt
    );

    socket.io.on(
      "reconnect_failed",
      onReconnectFailed
    );

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    return () => {
      clearTimeout(disconnectPopupTimerRef.current);
      clearTimeout(reconnectSuccessTimerRef.current);

      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);

      socket.io.off(
        "reconnect_attempt",
        onReconnectAttempt
      );

      socket.io.off(
        "reconnect_failed",
        onReconnectFailed
      );

      window.removeEventListener(
        "offline",
        onOffline
      );

      window.removeEventListener(
        "online",
        onOnline
      );

      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const connectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    manuallyDisconnected.current = false;

    if (!socket.connected) {
      setStatus("connecting");
      socket.connect();
    }
  }, []);

  const disconnectSocket = useCallback(() => {
    const socket = socketRef.current;

    if (!socket) return;

    manuallyDisconnected.current = true;

    clearTimeout(disconnectPopupTimerRef.current);
    clearTimeout(reconnectSuccessTimerRef.current);

    setShowDisconnectPopup(false);
    setShowReconnectSuccessPopup(false);

    setStatus("disconnected");
    setReconnectAttempts(0);

    socket.disconnect();
  }, []);

  return (
    <SocketContext.Provider
      value={{
        socketRef,
        status,
        isConnected:
          status === "connected",
        isReconnecting:
          status === "reconnecting" ||
          status === "connecting",
        reconnectAttempts,
        lastDisconnectedAt,
        showDisconnectPopup,
        showReconnectSuccessPopup,
        connectSocket,
        disconnectSocket,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};