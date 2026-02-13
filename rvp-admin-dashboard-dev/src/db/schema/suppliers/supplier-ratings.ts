import {
  mysqlTable,
  int,
  decimal,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";
import { suppliers } from "./suppliers";
import { users } from "../users/users";

export const supplierRatings = mysqlTable("supplier_ratings", {
  id: int("id").primaryKey().autoincrement(),
  supplierId: int("supplier_id").references(() => suppliers.id),
  rating: decimal("rating", { precision: 3, scale: 2 }).notNull(),
  title: text("title"),
  comment: text("comment"),
  ratedBy: int("rated_by").references(() => users.id),
  dateCreated: timestamp("date_created").defaultNow(),
  dateModified: timestamp("date_modified").defaultNow().onUpdateNow(),
});
