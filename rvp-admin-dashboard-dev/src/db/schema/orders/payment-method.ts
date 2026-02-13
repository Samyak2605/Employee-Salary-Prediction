import {
  int,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

export const paymentMethods = mysqlTable("tbl_payment_list", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 255 }).notNull(),
  img: varchar("img", { length: 255 }),
  attributes: text("attributes"),
  status: int("status").default(1),
  subtitle: text("subtitle"),
  p_show: int("p_show").default(1),
});

export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type NewPaymentMethod = typeof paymentMethods.$inferInsert;

