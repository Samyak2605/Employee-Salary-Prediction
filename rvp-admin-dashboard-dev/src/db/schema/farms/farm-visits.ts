import {
  datetime,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "../users/users";
import { farms } from "../suppliers/farms";
import { suppliers } from "../suppliers/suppliers";

export const farmVisits = mysqlTable("farm_visits", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  farmId: int("farm_id")
    .notNull()
    .references(() => farms.id),
  supplierId: int("supplier_id")
    .notNull()
    .references(() => suppliers.id),
  visitDatetime: datetime("visit_datetime", { fsp: 0 }),
  visitPurpose: varchar("visit_purpose", { length: 255 }),
  comments: text("comments"),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  status: mysqlEnum("status", [
    "pending",
    "scheduled",
    "completed",
    "cancelled",
  ]).default("pending"),
  dateCreated: timestamp("date_created").defaultNow(),
});

export type NewFarmVisit = typeof farmVisits.$inferInsert;
