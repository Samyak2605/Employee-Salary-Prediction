import { sql } from "drizzle-orm";
import {
  bigint,
  datetime,
  index,
  int,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "../users/users";

export const whatsappCustomers = mysqlTable(
  "whatsapp_customers",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .primaryKey()
      .autoincrement(),

    name: varchar("name", { length: 255 }),
    phoneNumber: varchar("phone_number", { length: 10 }).notNull(),
    userId: int("user_id").references(() => users.id),

    waId: varchar("wa_id", { length: 20 }).notNull().unique(),

    lastInboundAt: datetime("last_inbound_at"),
    lastMessageAt: datetime("last_message_at"),

    createdAt: datetime("created_at")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),

    updatedAt: datetime("updated_at")
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    index("idx_customers_last_message").on(table.lastMessageAt),
    uniqueIndex("uq_whatsapp_customers_wa_id").on(table.waId),
  ],
);

export type NewCustomer = typeof whatsappCustomers.$inferInsert;
