"use client";

import { disconnectSocket, initSocket } from "@/socket";
import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";

/**
 * React hook to manage socket connection
 * Automatically initializes and cleans up socket connection
 * @returns Socket instance or null if not connected
 */
export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef<{
    connect: () => void;
    disconnect: () => void;
    connect_error: (err: Error) => void;
  } | null>(null);

  useEffect(() => {
    let mounted = true;

    async function connect() {
      try {
        const socketInstance = await initSocket();
        socketRef.current = socketInstance;
        
        if (!mounted) {
          // Component unmounted before socket initialized, disconnect it
          socketInstance.disconnect();
          return;
        }

        setSocket(socketInstance);
        setIsConnected(socketInstance.connected);

        // Event handler functions
        const handleConnect = () => {
          if (mounted) {
            setIsConnected(true);
            setError(null);
          }
        };

        const handleDisconnect = () => {
          if (mounted) {
            setIsConnected(false);
          }
        };

        const handleConnectError = (err: Error) => {
          if (mounted) {
            setIsConnected(false);
            setError(err.message);
          }
        };

        // Store handlers for cleanup
        handlersRef.current = {
          connect: handleConnect,
          disconnect: handleDisconnect,
          connect_error: handleConnectError,
        };

        // Attach event listeners
        socketInstance.on("connect", handleConnect);
        socketInstance.on("disconnect", handleDisconnect);
        socketInstance.on("connect_error", handleConnectError);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to connect");
          setIsConnected(false);
        }
      }
    }

    connect();

    return () => {
      mounted = false;
      
      // Remove event listeners before disconnecting
      const socketInstance = socketRef.current;
      const handlers = handlersRef.current;
      
      if (socketInstance && handlers) {
        socketInstance.off("connect", handlers.connect);
        socketInstance.off("disconnect", handlers.disconnect);
        socketInstance.off("connect_error", handlers.connect_error);
      }
      
      disconnectSocket();
    };
  }, []);

  return { socket, isConnected, error };
}
