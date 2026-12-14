
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Socket } from "socket.io-client";
import { socket } from "../services/socket.service";
import { useAuth } from "./AuthContext";

interface SocketContextType {
  socket: Socket;
  isConnected: boolean;
  onlineUsers: string[];
}

const SocketContext = createContext<
  SocketContextType | undefined
>(undefined);

export const SocketProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { user } = useAuth();

  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) {
      socket.disconnect();
      setIsConnected(false);
      setOnlineUsers([]);
      return;
    }

    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log("Socket disconnected");
      setIsConnected(false);
      setOnlineUsers([]);
    };

    const handleOnlineUsers = (users: string[]) => {
      setOnlineUsers(users);
    };

    const handleConnectError = (error: Error) => {
      console.error("Socket connection error:", error.message);
      setIsConnected(false);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("onlineUsers", handleOnlineUsers);
    socket.on("connect_error", handleConnectError);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("onlineUsers", handleOnlineUsers);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
      setIsConnected(false);
      setOnlineUsers([]);
    };
  }, [userId]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        onlineUsers,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error(
      "useSocket must be used inside SocketProvider"
    );
  }

  return context;
};
