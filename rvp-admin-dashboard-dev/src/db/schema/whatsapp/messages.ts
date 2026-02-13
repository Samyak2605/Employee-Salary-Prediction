import { sql } from "drizzle-orm";
import {
  bigint,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { whatsappCustomers } from "./customers";

export const messages = mysqlTable(
  "messages",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .primaryKey()
      .autoincrement(),

    customerId: bigint("customer_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => whatsappCustomers.id),

    waMessageId: varchar("wa_message_id", { length: 255 }).notNull(),

    fromNumber: varchar("from_number", { length: 20 }).notNull(),
    toNumber: varchar("to_number", { length: 20 }).notNull(),

    direction: mysqlEnum("direction", ["inbound", "outbound"]).notNull(),

    messageType: mysqlEnum("message_type", [
      "text",
      "image",
      "video",
      "document",
      "template",
      "interactive",
    ]).notNull(),

    textBody: text("text_body"),
    mediaId: varchar("media_id", { length: 255 }),
    templateName: varchar("template_name", { length: 255 }),

    messageTimestamp: datetime("message_timestamp")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),

    createdAt: datetime("created_at")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    uniqueIndex("uq_messages_wa_message_id").on(table.waMessageId),
    index("idx_messages_customer_time").on(
      table.customerId,
      table.messageTimestamp,
    ),
  ],
);

export type NewMessage = typeof messages.$inferInsert;
