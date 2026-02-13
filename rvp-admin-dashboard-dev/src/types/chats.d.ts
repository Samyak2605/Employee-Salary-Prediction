import { getWhatsappChat, getWhatsAppChatList } from "@/data-access/messages";

export type WhatsappUserSummary = Awaited<
  ReturnType<typeof getWhatsAppChatList>
>["chatList"][number];

export type WhatsappChat = Awaited<
  ReturnType<typeof getWhatsappChat>
>["chat"][number];
