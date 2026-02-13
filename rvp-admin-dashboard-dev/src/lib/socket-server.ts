import { Server as SocketIOServer } from "socket.io";
import { WhatsappChat } from "@/types/chats";

// Global variable to store the Socket.IO server instance
let ioInstance: SocketIOServer | null = null;

/**
 * Initialize the Socket.IO server instance
 * This should be called from server.ts after creating the io instance
 */
export function setSocketServer(io: SocketIOServer) {
  ioInstance = io;
}

/**
 * Get the Socket.IO server instance
 * Use this from webhook or other server-side code to emit events
 */
export function getSocketServer(): SocketIOServer | null {
  return ioInstance;
}

/**
 * Emit a new message to all clients
 */
export function emitNewMessage(message: WhatsappChat) {
  const io = getSocketServer();
  if (!io) {
    console.warn("Socket.IO server not initialized. Message not broadcasted.");
    return;
  }

  // Emit to all clients
  io.emit("new-message", message);

  console.log(`Broadcasted new message to all clients`);
}

/**
 * Emit message status update (sent, delivered, read, failed)
 * @param data - Status update data
 */
export function emitMessageStatus(data: {
  messageId: number;
  waMessageId: string;
  status: "sent" | "delivered" | "read" | "failed";
}) {
  const io = getSocketServer();
  if (!io) {
    console.warn("Socket.IO server not initialized. Status not broadcasted.");
    return;
  }

  io.emit("message-status", data);

  console.log(
    `Broadcasted message status: ${data.status} for message ${data.waMessageId}`,
  );
}
