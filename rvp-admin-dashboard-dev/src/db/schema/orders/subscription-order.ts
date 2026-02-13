import { sql } from "drizzle-orm";
import {
  date,
  float,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const subscriptionOrders = mysqlTable(
  "tbl_subscribe_order",
  {
    id: int("id").autoincrement().primaryKey(),
    parentId: int("parent_id"),
    orderToken: varchar("order_token", { length: 50 }),
    userId: int("uid").notNull(),
    orderDate: date("odate").notNull(),
    paymentMethodId: int("p_method_id"),
    address: text("address").notNull(),
    deliveryGroupId: int("delivery_group_id"),
    landmark: text("landmark"),
    deliveryCharge: float("d_charge").notNull(),
    couponId: float("cou_id").notNull(),
    couponAmt: float("cou_amt").notNull(),
    orderTotal: float("o_total").notNull(),
    subtotal: float("subtotal").notNull(),
    transId: text("trans_id"),
    additionalNote: text("a_note"),
    additionalStatus: int("a_status").notNull().default(0),
    rid: int("rid").notNull().default(0), // don't know what it is
    walletAmt: float("wall_amt"),
    name: text("name").notNull(),
    mobile: text("mobile"),
    status: mysqlEnum("status", [
      "pending",
      "failed",
      "completed",
      "processing",
      "cancelled",
      "shipped",
    ]).notNull(),
    lastModified: timestamp("lastModified", { mode: "string" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`CURRENT_TIMESTAMP`),
    preferredTiming: varchar("preferred_timing", { length: 50 }),
    deliveryAddressId: int("delivery_address_id"),
    paymentOrderId: varchar("payment_order_id", { length: 20 }),
    commentReject: text("comment_reject"),
  },
  (table) => [
    index("uid_idx").on(table.userId),
    index("status_idx").on(table.status),
  ],
);
