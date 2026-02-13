"use client";

import { io, Socket } from "socket.io-client";
import { getSession } from "next-auth/react";
import { BASE_URL } from "./config/config";

let socketInstance: Socket | null = null;

/**
 * Initialize socket connection with authentication token
 * @returns Socket instance
 */
export async function initSocket(): Promise<Socket> {
  if (socketInstance?.connected) {
    return socketInstance;
  }

  // Disconnect existing instance if any
  if (socketInstance) {
    socketInstance.disconnect();
  }

  const session = await getSession();
  const socketToken = session?.user?.socketToken;

  if (!socketToken) {
    throw new Error("No socket token available. Please log in.");
  }

  socketInstance = io(BASE_URL, {
    auth: {
      token: socketToken,
    },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  return socketInstance;
}

/**
 * Get the socket instance (will initialize if needed)
 * @returns Socket instance
 */
export async function getSocket(): Promise<Socket> {
  if (!socketInstance) {
    return await initSocket();
  }
  return socketInstance;
}

/**
 * Disconnect socket
 */
export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
