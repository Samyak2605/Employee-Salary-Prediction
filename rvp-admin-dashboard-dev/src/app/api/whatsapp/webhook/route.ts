import { getDb } from "@/db";
import { users } from "@/db/schema/users/users";
import { NewCustomer, whatsappCustomers } from "@/db/schema/whatsapp/customers";
import { messages, NewMessage } from "@/db/schema/whatsapp/messages";
import {
  messageStatuses,
  NewMessageStatus,
} from "@/db/schema/whatsapp/statuses";
import { emitMessageStatus, emitNewMessage } from "@/lib/socket-server";
import { isIncomingMessage, isStatusUpdate } from "@/lib/utils";
import { eq } from "drizzle-orm";

const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

const WHATSAPP_API_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    console.log("WEBHOOK VERIFIED");
    return new Response(challenge, { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const raw = await req.text();

  // Remove BOM + non-breaking spaces
  const cleaned = raw.replace(/^\uFEFF/, "").replace(/\u00A0/g, " ");

  const body = JSON.parse(cleaned);

  const timestamp = new Date().toISOString().replace("T", " ").slice(0, 19);
  console.log(`\n\nWebhook received ${timestamp}\n`);
  console.dir(body, { depth: null });

  // queueMicrotask(() => processWebhook(body));
  await processWebhook(body);

  return new Response("OK", { status: 200 });
}

export async function processWebhook(body: WhatsAppWebhookPayload) {
  try {
    const db = await getDb();

    const toNumber =
      body.entry[0].changes[0].value.metadata.display_phone_number;

    if (isIncomingMessage(body)) {
      const contact = body.entry[0].changes[0].value.contacts[0];
      const messagesArr = body.entry[0].changes[0].value.messages;

      for (const message of messagesArr) {
        // find customer by wa_id
        let customer = await db
          .select({ id: whatsappCustomers.id })
          .from(whatsappCustomers)
          .where(eq(whatsappCustomers.waId, contact.wa_id))
          .limit(1);

        if (customer.length === 0) {
          // if customer not found, find user by phone number
          const phoneNumber = message.from.slice(-10);

          const user = await db
            .select()
            .from(users)
            .where(eq(users.mobile, phoneNumber))
            .limit(1);

          if (user.length === 0) {
            console.error(`User not found for phone number: ${phoneNumber}`);
          }

          // create new customer
          const newCustomer: NewCustomer = {
            waId: contact.wa_id,
            phoneNumber: message.from,
            userId: user.length > 0 ? user[0].id : null,
            name: contact.profile.name,
            lastInboundAt: new Date(Number(message.timestamp) * 1000),
            lastMessageAt: new Date(Number(message.timestamp) * 1000),
          };

          customer = await db
            .insert(whatsappCustomers)
            .values(newCustomer)
            .$returningId();
        }

        const newMessage: NewMessage = {
          customerId: customer[0].id,
          waMessageId: message.id,
          fromNumber: message.from,
          toNumber: toNumber,
          direction: "inbound",
          messageType: message.type as WhatsAppMessageType,
          textBody: message.text?.body,
          messageTimestamp: new Date(Number(message.timestamp) * 1000),
        };

        // Insert message
        const insertedMessage = await db
          .insert(messages)
          .values(newMessage)
          .$returningId();

        // Fetch the inserted message to get the full data with ID
        const [insertedMessageData] = await db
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
          .where(eq(messages.id, insertedMessage[0].id))
          .limit(1);

        // Emit new message event to clients
        if (insertedMessageData) {
          emitNewMessage(insertedMessageData);
        }
      }

      // update customer last message and inbound at
      await db
        .update(whatsappCustomers)
        .set({
          lastMessageAt: new Date(
            Number(messagesArr[messagesArr.length - 1].timestamp) * 1000,
          ),
          lastInboundAt: new Date(Number(messagesArr[0].timestamp) * 1000),
        })
        .where(eq(whatsappCustomers.waId, contact.wa_id));
    } else if (isStatusUpdate(body)) {
      const statuses = body.entry[0].changes[0].value.statuses;

      for (const status of statuses) {
        const message = await db
          .select({ id: messages.id })
          .from(messages)
          .where(eq(messages.waMessageId, status.id))
          .limit(1);

        if (message.length === 0) {
          console.error(`Message not found for status: ${status.id}`);
          continue;
        }

        const newStatus: NewMessageStatus = {
          messageId: message[0].id,
          waMessageId: status.id,
          status: status.status,
          statusTimestamp: new Date(Number(status.timestamp) * 1000),
          pricingCategory: status.pricing?.category,
          billable: status.pricing?.billable ? 1 : 0,
        };

        await db.insert(messageStatuses).values(newStatus);

        // Emit message status update to clients
        emitMessageStatus({
          messageId: message[0].id,
          waMessageId: status.id,
          status: status.status,
        });
      }
    }
  } catch (error) {
    console.error(`Error processing webhook: ${error}`);
  }
}

export async function markMessageAsRead(messageId: string) {
  const body = {
    messaging_product: "whatsapp",
    status: "read",
    message_id: messageId,
  };

  const req = await fetch(WHATSAPP_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const result = (await req.json()) as { success: boolean };

  if (result.success) {
    console.log(`Message ${messageId} marked as read`);
  } else {
    console.error(`Failed to mark message ${messageId} as read`);
  }
}
