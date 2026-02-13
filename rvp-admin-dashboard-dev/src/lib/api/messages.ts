import type { FacebookTemplate } from "@/types/messages";
import { WhatsappChat, WhatsappUserSummary } from "@/types/chats";
import { BASE_URL } from "@/config/config";

export interface FetchTemplatesResponse {
  data: FacebookTemplate[];
  success: boolean;
  error?: string;
}

/**
 * Fetch WhatsApp message templates from the API
 */
export async function fetchTemplates(): Promise<FacebookTemplate[]> {
  const res = await fetch("/api/messages/templates", {
    cache: "no-store", // Always fetch fresh data
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const errorMessage = errorData?.error || "Failed to fetch templates";
    throw new Error(errorMessage);
  }

  const apiResponse: FetchTemplatesResponse = await res.json();

  if (!apiResponse.success) {
    throw new Error(apiResponse.error || "Failed to fetch templates");
  }

  return apiResponse.data || [];
}

/**
 * API response types for WhatsApp chats
 */
interface ChatListApiResponse {
  success: boolean;
  data: {
    chatList: WhatsappUserSummary[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  error?: string;
}

interface ChatMessagesApiResponse {
  success: boolean;
  data: {
    chat: WhatsappChat[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  error?: string;
}

/**
 * Fetch WhatsApp chat list from the API (server-side)
 */
export async function fetchWhatsAppChatList(
  limit: number = 20,
  page: number = 1,
): Promise<{
  chatList: WhatsappUserSummary[];
  pagination: {
    totalPages: number;
    currentPage: number;
    totalItems: number;
    hasMore: boolean;
  };
}> {
  const params = new URLSearchParams();
  params.append("limit", String(limit));
  params.append("page", String(page));

  const res = await fetch(`${BASE_URL}/api/whatsapp/chats?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const errorMessage = errorData?.error || "Failed to fetch chat list";
    throw new Error(errorMessage);
  }

  const apiResponse: ChatListApiResponse = await res.json();

  if (!apiResponse.success) {
    throw new Error(apiResponse.error || "Failed to fetch chat list");
  }

  return apiResponse.data;
}

/**
 * Fetch WhatsApp chat messages for a specific phone number from the API (server-side)
 */
export async function fetchWhatsAppChatMessages(
  phoneNumber: string,
  limit: number = 20,
  page: number = 1,
): Promise<{
  chat: WhatsappChat[];
  pagination: {
    totalPages: number;
    currentPage: number;
    totalItems: number;
    hasMore: boolean;
  };
}> {
  const params = new URLSearchParams();
  params.append("limit", String(limit));
  params.append("page", String(page));

  const res = await fetch(`${BASE_URL}/api/whatsapp/chats/${phoneNumber}?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const errorMessage = errorData?.error || "Failed to fetch chat messages";
    throw new Error(errorMessage);
  }

  const apiResponse: ChatMessagesApiResponse = await res.json();

  if (!apiResponse.success) {
    throw new Error(apiResponse.error || "Failed to fetch chat messages");
  }

  return apiResponse.data;
}

