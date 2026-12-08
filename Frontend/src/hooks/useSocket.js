import { useContext } from "react";
import { SocketContext } from "../context/SocketContext";

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error(
      "useSocket must be used inside SocketProvider"
    );
  }

  return {
    socketRef: context.socketRef,
    status: context.status,
    isConnected: context.isConnected,
    isReconnecting: context.isReconnecting,
    reconnectAttempts: context.reconnectAttempts,
    lastDisconnectedAt:
      context.lastDisconnectedAt,
    showDisconnectPopup:
      context.showDisconnectPopup,
    showReconnectSuccessPopup:
      context.showReconnectSuccessPopup,
    connectSocket: context.connectSocket,
    disconnectSocket:
      context.disconnectSocket,
  };
};