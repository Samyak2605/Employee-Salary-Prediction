import "server-only";

import { getDb } from "@/db";
import { whatsappCustomers } from "@/db/schema/whatsapp/customers";
import { messages } from "@/db/schema/whatsapp/messages";
import { messageStatuses } from "@/db/schema/whatsapp/statuses";
import type { FacebookTemplate } from "@/types/messages";
import { and, count, desc, eq, not, or, sql } from "drizzle-orm";
import { checkPermission } from "./admin";

const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION;
const WABA_ID = process.env.WABA_ID;

/**
 * Facebook Graph API Template Response Type
 */
interface FacebookTemplatesResponse {
  data: FacebookTemplate[];
  paging?: {
    cursors?: {
      before?: string;
      after?: string;
    };
    next?: string;
    previous?: string;
  };
}

/**
 * Fetch WhatsApp message templates from Facebook Graph API
 */
export async function fetchWhatsAppTemplates(): Promise<{
  success: boolean;
  templates?: FacebookTemplate[];
  error?: string;
}> {
  try {
    await checkPermission("template", "view");
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "You do not have permission to view templates",
    };
  }

  try {
    if (!WHATSAPP_ACCESS_TOKEN) {
      console.error(
        "WHATSAPP_ACCESS_TOKEN is not set in environment variables!",
      );
      return {
        success: false,
        error: "WhatsApp access token not configured",
      };
    }

    const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${WABA_ID}/message_templates`;

    console.log(`Fetching templates from: ${url}`);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    const result: FacebookTemplatesResponse = await response.json();

    if (!response.ok) {
      console.error("Failed to fetch templates:", result);
      const errorMsg =
        (result as any).error?.message ||
        `HTTP ${response.status}: ${response.statusText}`;
      return {
        success: false,
        error: errorMsg,
      };
    }

    console.log(`Successfully fetched ${result.data?.length || 0} templates`);

    // Log template details for debugging
    if (result.data && result.data.length > 0) {
      console.log("Template details:");
      result.data.forEach((template) => {
        console.log(
          `  - Name: ${template.name}, Language: ${template.language}, Status: ${template.status}`,
        );
      });
    }

    return {
      success: true,
      templates: result.data || [],
    };
  } catch (error) {
    console.error("Error fetching templates:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function getWhatsAppChatList(
  limit: number = 20,
  page: number = 1,
) {
  // await checkPermission("whatsapp-chat", "view");

  const offset = (page - 1) * limit;

  const db = await getDb();

  const unreadCountSubquery = db
    .select({
      customerId: messages.customerId,
      unreadCount: sql<number>`COALESCE(${count(messages.id)}, 0)`.as(
        "unreadCount",
      ),
    })
    .from(messages)
    .leftJoin(messageStatuses, eq(messages.id, messageStatuses.messageId))
    .where(
      and(
        eq(messages.direction, "inbound"),
        not(eq(messageStatuses.status, "read")),
      ),
    )
    .groupBy(messages.id)
    .as("unreadCountSubquery");

  const lastMessageSubquery = db
    .select({
      customerId: messages.customerId,
      messageId: messages.id,
      messageTimestamp: messages.messageTimestamp,
      direction: messages.direction,
      messageType: messages.messageType,
      textBody: messages.textBody,
      mediaId: messages.mediaId,
      templateName: messages.templateName,
    })
    .from(messages)
    .orderBy(desc(messages.messageTimestamp))
    .groupBy(messages.id)
    .limit(1)
    .as("lastMessageSubquery");

  const chatList = await db
    .select({
      customerId: whatsappCustomers.id,
      name: whatsappCustomers.name,
      userId: whatsappCustomers.userId,
      phoneNumber: whatsappCustomers.phoneNumber,
      waId: whatsappCustomers.waId,
      lastInboundAt: whatsappCustomers.lastInboundAt,
      lastMessageAt: sql<Date>`COALESCE(${whatsappCustomers.lastMessageAt}, ${lastMessageSubquery.messageTimestamp})`,
      messageId: lastMessageSubquery.messageId,
      messageTimestamp: lastMessageSubquery.messageTimestamp,
      direction: lastMessageSubquery.direction,
      messageType: lastMessageSubquery.messageType,
      textBody: lastMessageSubquery.textBody,
      mediaId: lastMessageSubquery.mediaId,
      templateName: lastMessageSubquery.templateName,
      unreadCount:
        sql<number>`COALESCE(${unreadCountSubquery.unreadCount}, 0)`.as(
          "unreadCount",
        ),
    })
    .from(whatsappCustomers)
    .leftJoin(
      lastMessageSubquery,
      eq(whatsappCustomers.id, lastMessageSubquery.customerId),
    )
    .leftJoin(
      unreadCountSubquery,
      eq(whatsappCustomers.id, unreadCountSubquery.customerId),
    )
    .orderBy(desc(lastMessageSubquery.messageTimestamp))
    .offset(offset)
    .limit(limit);

  const [{ count: itemCount }] = await db
    .select({ count: count(messages.id) })
    .from(messages)
    .groupBy(messages.fromNumber);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { chatList, pagination };
}

export async function getWhatsappChat(
  fromNumber: string,
  limit: number = 20,
  page: number = 1,
) {
  // await checkPermission("whatsapp-chat", "view");

  const offset = (page - 1) * limit;

  const db = await getDb();

  const chat = await db
    .select({
      id: messages.id,
      customerId: messages.customerId,
      waMessageId: messages.waMessageId,
      fromNumber: messages.fromNumber,
      toNumber: messages.toNumber,
      direction: messages.direction,
      messageType: messages.messageType,
      textBody: messages.textBody,
      mediaId: messages.mediaId,
      templateName: messages.templateName,
      messageTimestamp: messages.messageTimestamp,
    })
    .from(messages)
    .where(
      or(
        eq(messages.fromNumber, fromNumber),
        eq(messages.toNumber, fromNumber),
      ),
    )
    .orderBy(desc(messages.messageTimestamp))
    .offset(offset)
    .limit(limit);

  const [{ count: itemCount }] = await db
    .select({ count: count(messages.id) })
    .from(messages)
    .where(
      or(
        eq(messages.fromNumber, fromNumber),
        eq(messages.toNumber, fromNumber),
      ),
    );

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { chat, pagination };
}
