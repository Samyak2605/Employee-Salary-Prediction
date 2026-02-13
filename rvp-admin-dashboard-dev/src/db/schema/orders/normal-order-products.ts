import {
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
} from "drizzle-orm/mysql-core";
import { products } from "../products/products";
import { normalOrders } from "./normal-orders";

export const normalOrderProducts = mysqlTable(
  "tbl_normal_order_product",
  {
    id: int().primaryKey().autoincrement(),
    orderId: int("oid")
      .notNull()
      .references(() => normalOrders.id),
    productQuantity: int("pquantity").notNull(),
    productTitle: text("ptitle").notNull(),
    productDiscount: int("pdiscount").notNull(),
    productImg: text("pimg").notNull(),
    productPrice: int("pprice").notNull(),
    productType: text("ptype").notNull(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    status: mysqlEnum([
      "pending",
      "delivered",
      "cancelled",
      "returned",
    ]).default("pending"),
  },
  (table) => [
    index("order_id_idx").on(table.orderId),
    index("product_id_idx").on(table.productId),
  ],
);
