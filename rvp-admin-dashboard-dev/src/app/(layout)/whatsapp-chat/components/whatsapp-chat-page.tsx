"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPhoneNumber, formatTimeAgo, is24HoursAgo } from "@/lib/utils";
import { WhatsappUserSummary } from "@/types/chats";
import {
  IconBrandWhatsapp,
  IconPhone,
  IconSearch,
  IconUser,
} from "@tabler/icons-react";
import { useState, useEffect, useRef } from "react";
import ChatWindow from "./chat-window";
import { useSocket } from "@/hooks/use-socket";
import Loading from "@/components/loading";

export default function WhatsAppChatPage() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [chatList, setChatList] = useState<WhatsappUserSummary[]>([]);
  const [isLoadingChatList, setIsLoadingChatList] = useState(true);
  
  const { socket, isConnected } = useSocket();
  const hasRequestedChatList = useRef(false);

  // Fetch chat list when socket connects
  useEffect(() => {
    if (!socket || !isConnected) {
      return;
    }

    // Request chat list only once
    if (!hasRequestedChatList.current) {
      setIsLoadingChatList(true);
      socket.emit("fetch-chat-list", {
        limit: 20,
        page: 1,
      });
      hasRequestedChatList.current = true;
    }

    // Listen for chat list updates
    const handleChatList = (data: {
      chatList: WhatsappUserSummary[];
      pagination?: {
        totalPages: number;
        currentPage: number;
        totalItems: number;
        hasMore: boolean;
      };
    }) => {
      setChatList(data.chatList);
      setIsLoadingChatList(false);
    };

    socket.on("chat-list", handleChatList);

    return () => {
      socket.off("chat-list", handleChatList);
    };
  }, [socket, isConnected]);

  const filteredChatList = chatList.filter(
    (chat) =>
      chat.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.phoneNumber.includes(searchQuery),
  );

  if (isLoadingChatList) {
    return (
      <div className="flex h-[calc(100vh-56px)] items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div
      className="flex h-[calc(100vh-56px)] flex-col overflow-hidden
        sm:h-[calc(100vh-60px)] md:h-[calc(100vh-64px)]"
    >
      <div
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden
          lg:flex-row"
      >
        {/* Left Sidebar - Chat List */}
        <div
          className="flex w-full shrink-0 flex-col border-r border-gray-200
            bg-white lg:w-80 xl:w-96"
        >
          {/* Header */}
          <div className="border-b border-gray-200 bg-green-50 p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-green-600 p-2">
                <IconBrandWhatsapp className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">
                WhatsApp Chat
              </h1>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <IconSearch
                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2
                  transform text-gray-400"
              />
              <Input
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white pl-10"
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {filteredChatList.length === 0 ? (
              <div
                className="flex h-full flex-col items-center justify-center p-8
                  text-gray-500"
              >
                <IconSearch className="mb-4 h-12 w-12 text-gray-300" />
                <p className="text-sm">No chats found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredChatList.map((chat) => (
                  <button
                    key={chat.customerId}
                    onClick={() => setSelectedUserId(chat.customerId)}
                    className={`w-full p-4 text-left transition-colors
                      hover:bg-gray-50 ${
                        selectedUserId === chat.customerId
                          ? "border-l-4 border-l-green-600 bg-green-50"
                          : ""
                      }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className="relative shrink-0">
                        <div
                          className="flex h-12 w-12 items-center justify-center
                            rounded-full bg-green-100"
                        >
                          <IconUser className="h-6 w-6 text-green-600" />
                        </div>
                        {chat.lastInboundAt &&
                          is24HoursAgo(chat.lastInboundAt) && (
                            <div
                              className="absolute right-0 bottom-0 h-3 w-3
                                rounded-full border-2 border-white bg-green-500"
                            ></div>
                          )}
                      </div>

                      {/* Chat Info */}
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between">
                          <h3 className="truncate font-semibold text-gray-900">
                            {chat.name}
                          </h3>
                          <span className="ml-2 shrink-0 text-xs text-gray-500">
                            {formatTimeAgo(chat.lastMessageAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm text-gray-600">
                            {chat.textBody}
                          </p>
                          {chat.direction === "inbound" &&
                            chat.unreadCount > 0 && (
                              <Badge
                                className="shrink-0 bg-green-600 text-white"
                              >
                                {chat.unreadCount}
                              </Badge>
                            )}
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          <IconPhone className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {formatPhoneNumber(chat.phoneNumber)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Chat Window */}
        <ChatWindow
          userDetails={
            chatList.find((chat) => chat.customerId === selectedUserId) ?? null
          }
        />
      </div>
    </div>
  );
}
