"use client";

import { sendTextMessage } from "@/actions/messages";
import Loading from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSocket } from "@/hooks/use-socket";
import { cn, formatTimeAgo } from "@/lib/utils";
import { WhatsappChat, WhatsappUserSummary } from "@/types/chats";
import { IconBrandWhatsapp, IconSend, IconUser } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

interface ChatWindowProps {
  userDetails: WhatsappUserSummary | null;
}

export default function ChatWindow({ userDetails }: ChatWindowProps) {
  const [typedMessage, setTypedMessage] = useState("");
  const [chatsData, setChatsData] = useState<WhatsappChat[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);

  const { socket, isConnected } = useSocket();
  const userDetailsRef = useRef<WhatsappUserSummary | null>(userDetails);
  const currentCustomerIdRef = useRef<number | null>(null);

  // Keep refs in sync
  useEffect(() => {
    userDetailsRef.current = userDetails;
    currentCustomerIdRef.current = userDetails?.customerId ?? null;
  }, [userDetails]);

  // Set up persistent socket listener for new messages (independent of userDetails)
  useEffect(() => {
    if (!socket || !isConnected) {
      return;
    }

    // Listen for new messages - this listener persists across userDetails changes
    const handleNewMessage = (message: WhatsappChat) => {
      console.log("New message received via socket:", message);

      const currentCustomerId = currentCustomerIdRef.current;
      console.log(
        "Current customerId:",
        currentCustomerId,
        "Message customerId:",
        message.customerId,
      );

      // Check if the message belongs to the current chat using customerId
      if (currentCustomerId && message.customerId === currentCustomerId) {
        console.log("Message matches current chat, adding to UI");

        setChatsData((prev) => {
          // Check if message already exists to avoid duplicates
          const exists = prev.some((m) => m.id === message.id);
          if (exists) {
            console.log("Message already exists, skipping duplicate");
            return prev;
          }
          console.log(
            "Adding new message to state. Previous count:",
            prev.length,
          );
          // Add new message to the beginning (since we display in reverse)
          return [message, ...prev];
        });
      } else {
        console.log("Message does not match current chat");
      }
    };

    console.log("Setting up new-message listener");
    socket.on("new-message", handleNewMessage);

    return () => {
      console.log("Cleaning up new-message listener");
      socket.off("new-message", handleNewMessage);
    };
  }, [socket, isConnected]);

  // Fetch messages when userDetails changes or socket connects
  useEffect(() => {
    if (!socket || !isConnected || !userDetails?.phoneNumber) {
      setIsLoadingChats(false);
      setChatsData([]);
      return;
    }

    // Reset state when switching chats
    setChatsData([]);
    setIsLoadingChats(true);

    // Request messages
    console.log("Requesting messages for:", userDetails.phoneNumber);
    socket.emit("fetch-chat-messages", {
      phoneNumber: userDetails.phoneNumber,
      limit: 20,
      page: 1,
    });

    // Listen for chat messages response
    const handleChatMessages = (data: {
      phoneNumber: string;
      messages: WhatsappChat[];
      pagination?: {
        totalPages: number;
        currentPage: number;
        totalItems: number;
        hasMore: boolean;
      };
    }) => {
      const currentUserDetails = userDetailsRef.current;
      if (
        currentUserDetails &&
        data.phoneNumber === currentUserDetails.phoneNumber
      ) {
        setChatsData(data.messages);
        setIsLoadingChats(false);
      }
    };

    // Set up event listener for chat messages
    socket.on("chat-messages", handleChatMessages);

    return () => {
      // Clean up event listener
      socket.off("chat-messages", handleChatMessages);
    };
  }, [socket, isConnected, userDetails?.phoneNumber, userDetails?.customerId]);

  if (isLoadingChats) return <Loading />;

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!userDetails) return;

    await sendTextMessage(userDetails.phoneNumber, typedMessage);
    setTypedMessage("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-gray-50">
      {userDetails?.customerId ? (
        <>
          {/* Chat Header */}
          <div className="border-b border-gray-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center
                  rounded-full bg-green-100"
              >
                <IconUser className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-gray-900">
                  {userDetails?.name ?? userDetails?.phoneNumber}
                </h2>
                <p className="text-xs text-gray-500">
                  {userDetails.phoneNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* Placeholder for messages */}
            {chatsData?.length && chatsData.length > 0 ? (
              <div className="flex flex-col-reverse gap-2">
                {chatsData.map((chat) => (
                  <div key={chat.id}>
                    <div
                      className={cn(
                        "flex",
                        chat.direction === "outbound"
                          ? "justify-end"
                          : "justify-start",
                      )}
                    >
                      <div className={cn("flex flex-col gap-1")}>
                        <p className="">{chat.textBody}</p>
                        <p className="text-xs text-gray-500">
                          {formatTimeAgo(chat.messageTimestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex h-full flex-col items-center justify-center
                  text-gray-500"
              >
                <IconBrandWhatsapp className="mb-4 h-16 w-16 text-gray-300" />
                <p className="text-sm">Chat messages will appear here</p>
                <p className="mt-2 text-xs text-gray-400">
                  Select a chat to start messaging
                </p>
              </div>
            )}
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 bg-white p-4">
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2"
            >
              <Input
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1"
              />

              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                <IconSend className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </>
      ) : (
        <div
          className="flex h-full flex-col items-center justify-center
            text-gray-500"
        >
          <IconBrandWhatsapp className="mb-4 h-24 w-24 text-gray-300" />
          <h2 className="mb-2 text-xl font-semibold">
            Welcome to WhatsApp Chat
          </h2>
          <p className="text-sm text-gray-400">
            Select a chat from the sidebar to start messaging
          </p>
        </div>
      )}
    </div>
  );
}
