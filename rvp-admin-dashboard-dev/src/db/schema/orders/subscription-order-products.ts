import {
  mysqlTable,
  int,
  text,
  varchar,
  date,
  mysqlEnum,
  index,
} from "drizzle-orm/mysql-core";
import { products } from "../products/products";

export const subscriptionOrderProducts = mysqlTable(
  "tbl_subscribe_order_product",
  {
    id: int("id").autoincrement().primaryKey(),
    orderId: int("oid").notNull(),
    productQuantity: int("pquantity").notNull(),
    productTitle: text("ptitle").notNull(),
    producDiscount: int("pdiscount").notNull(),
    productImg: text("pimg").notNull(),
    productPrice: int("pprice").notNull(),
    productType: text("ptype").notNull(),
    startDate: date("startdate").notNull(),
    endDate: date("enddate").notNull(),
    totalDelivery: int("totaldelivery").notNull(),
    productId: int("product_id").notNull(),
    selectDays: varchar("select_days", { length: 50 })
      .notNull()
      .references(() => products.id),
    preferredTiming: varchar("preferred_timing", { length: 50 }),
    status: mysqlEnum("status", [
      "pending",
      "delivered",
      "returned",
      "cancelled",
    ])
      .notNull()
      .default("pending"),
  },
  (table) => [
    index("idx_subscribe_order_product_product_id").on(table.productId),
  ],
);
