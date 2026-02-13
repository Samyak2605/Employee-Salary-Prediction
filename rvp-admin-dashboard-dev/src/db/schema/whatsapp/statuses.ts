import { sql } from "drizzle-orm";
import {
  bigint,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { messages } from "./messages";

export const messageStatuses = mysqlTable(
  "message_statuses",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .primaryKey()
      .autoincrement(),

    messageId: bigint("message_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => messages.id),

    waMessageId: varchar("wa_message_id", { length: 255 }).notNull(),

    status: mysqlEnum("status", [
      "sent",
      "delivered",
      "read",
      "failed",
    ]).notNull(),

    pricingCategory: mysqlEnum("pricing_category", [
      "service",
      "marketing",
      "utility",
      "auth",
    ]),

    billable: int("billable"), // TINYINT(1)

    statusTimestamp: datetime("status_timestamp").notNull(),

    createdAt: datetime("created_at")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [index("idx_message_status_wa_id").on(table.waMessageId)],
);

export type NewMessageStatus = typeof messageStatuses.$inferInsert;
