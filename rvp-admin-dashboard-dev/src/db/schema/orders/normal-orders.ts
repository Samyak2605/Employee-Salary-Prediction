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
import { users } from "../users/users";

export const normalOrders = mysqlTable(
  "tbl_normal_order",
  {
    id: int().primaryKey().autoincrement(),
    orderToken: varchar("order_token", { length: 50 }),
    userId: int("uid")
      .notNull()
      .references(() => users.id),
    orderDate: date("odate").notNull(),
    paymentMethodId: int("p_method_id"),
    address: text().notNull(),
    deliveryGroupId: int("delivery_group_id"),
    landmark: text(),
    deliveryCharge: float("d_charge").notNull(),
    couponId: float("cou_id").notNull(),
    couponAmount: float("cou_amt").notNull(),
    orderTotal: float("o_total").notNull(),
    subtotal: float("subtotal").notNull(),
    transactionId: text("trans_id"),
    additionalNote: text("a_note"),
    additionalNoteStatus: int("a_status").default(0),
    riderId: int("rid").notNull().default(0),
    walletAmount: float("wall_amt"),
    name: text().notNull(),
    mobile: text(),
    status: mysqlEnum([
      "pending",
      "failed",
      "completed",
      "processing",
      "cancelled",
      "shipped",
    ]).notNull(),
    commentReject: text("comment_reject"),
    lastModified: timestamp()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .onUpdateNow(),
    deliveryDate: date("delivery_date"),
    preferredTiming: varchar("preferred_timing", { length: 50 }),
    deliveryAddressId: int("delivery_address_id"),
    paymentOrderId: varchar("payment_order_id", { length: 20 }),
    orderSource: varchar("order_source", { length: 10 }),
    orderSourceId: varchar("order_source_id", { length: 50 }),
  },
  (table) => [
    index("uid_idx").on(table.userId),
    index("status_idx").on(table.status),
  ],
);
