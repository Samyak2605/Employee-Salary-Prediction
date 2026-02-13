import {
  decimal,
  int,
  mysqlTable,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";
import { products } from "./products";
import { users } from "../users/users";
import { sql } from "drizzle-orm";

export const productsRating = mysqlTable("product_ratings", {
  id: int().primaryKey().autoincrement(),
  orderId: int("order_id"),
  productId: int("product_id").references(() => products.id),
  rating: decimal({ precision: 3, scale: 2 }).notNull(),
  title: text(),
  comment: text(),
  by: int("rated_by").references(() => users.id),
  postedOn: timestamp("date_created").default(sql`CURRENT_TIMESTAMP`),
  modifiedOn: timestamp("date_modified")
    .default(sql`CURRENT_TIMESTAMP`)
    .onUpdateNow(),
});
