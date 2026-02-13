import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { verifySocketAuth } from "./src/data-access/socket-auth.js";
import "./src/types/socket.js";
import { NODE_ENV, HOSTNAME, PORT } from "./src/config/config";
import { fetchWhatsAppChatList, fetchWhatsAppChatMessages } from "./src/lib/api/messages.js";
import { setSocketServer } from "./src/lib/socket-server.js";

const dev = NODE_ENV !== "production"; // development or production

const app = next({ dev, hostname: HOSTNAME, port: PORT });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer, {
    cors: {
      origin: `http://${HOSTNAME}:${PORT}`,
      credentials: true,
    },
  });

  // Initialize socket server instance for use in webhooks and other server-side code
  setSocketServer(io);

  // Authentication middleware - MUST be before connection handler
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const user = verifySocketAuth(token);

      if (!user) {
        return next(new Error("Unauthorized: Invalid or missing token"));
      }

      // Store user information in socket.data for use in event handlers
      socket.data.user = user;
      next();
    } catch (error) {
      console.error("Socket authentication error:", error);
      next(new Error("Unauthorized: Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user;
    console.log(`User connected: ${user?.username} (ID: ${user?.userId})`);

    // Handle fetch-chat-list event
    socket.on("fetch-chat-list", async (data?: { limit?: number; page?: number }) => {
      try {
        const limit = data?.limit ?? 20;
        const page = data?.page ?? 1;
        const result = await fetchWhatsAppChatList(limit, page);
        
        socket.emit("chat-list", {
          chatList: result.chatList,
          pagination: result.pagination,
        });
      } catch (error) {
        console.error("Error fetching chat list:", error);
        socket.emit("chat-list", {
          chatList: [],
          pagination: {
            totalPages: 0,
            currentPage: 1,
            totalItems: 0,
            hasMore: false,
          },
        });
      }
    });

    // Handle fetch-chat-messages event
    socket.on("fetch-chat-messages", async (data: {
      phoneNumber: string;
      limit?: number;
      page?: number;
    }) => {
      try {
        const { phoneNumber, limit = 20, page = 1 } = data;
        const result = await fetchWhatsAppChatMessages(phoneNumber, limit, page);
        
        socket.emit("chat-messages", {
          phoneNumber,
          messages: result.chat,
          pagination: result.pagination,
        });
      } catch (error) {
        console.error("Error fetching chat messages:", error);
        socket.emit("chat-messages", {
          phoneNumber: data.phoneNumber,
          messages: [],
          pagination: {
            totalPages: 0,
            currentPage: 1,
            totalItems: 0,
            hasMore: false,
          },
        });
      }
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${user?.username}`);
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(PORT, () => {
      console.log(`> Ready on http://${HOSTNAME}:${PORT}`);
    });
});
