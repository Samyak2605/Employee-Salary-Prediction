import {
  mysqlTable,
  int,
  date,
  mysqlEnum,
  timestamp,
  decimal,
  text,
  varchar,
  index,
} from "drizzle-orm/mysql-core";
import { subscriptionOrders } from "./subscription-order";

export const subscriptionOrderDeliveries = mysqlTable(
  "tbl_subscribe_deliveries",
  {
    deliveryId: int("delivery_id").autoincrement().primaryKey(),
    subscriptionOrderId: int("subscription_order_id").references(
      () => subscriptionOrders.id,
      {
        onDelete: "cascade",
      },
    ),
    parentOrderId: int("parent_order_id"),
    deliveryDate: date("delivery_date").notNull(),
    status: mysqlEnum("status", [
      "pending",
      "processing",
      "failed",
      "shipped",
      "cancelled",
      "completed",
      "inactive",
      "cancelled_by_user",
    ]).default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
    riderLatitude: decimal("rider_latitude", { precision: 10, scale: 8 }),
    riderLongitude: decimal("rider_longitude", { precision: 11, scale: 8 }),
    riderId: int("rider_id"),
    remarks: text("remarks"),
    timePeriod: varchar("time_period", { length: 9 }),
    quantity: int("quantity"),
  },
  (table) => [index("subscription_order_id").on(table.subscriptionOrderId)],
);
