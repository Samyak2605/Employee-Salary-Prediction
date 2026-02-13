import {
  mysqlTable,
  int,
  varchar,
  text,
  tinyint,
  timestamp,
} from "drizzle-orm/mysql-core";
import { suppliers } from "./suppliers";

export const farms = mysqlTable("farms", {
  id: int("id").autoincrement().primaryKey(),
  supplierId: int("supplier_id").references(() => suppliers.id),
  farmName: varchar("farm_name", { length: 255 }).notNull(),
  totalCattleCount: int("total_cattle_count"),
  milkProductionCapacity: int("milk_production_capacity"),
  cattleBreeds: text("cattle_breeds"),
  farmVisitSupported: tinyint("farm_visit_supported"),
  farmVisitActive: tinyint("farm_visit_active"),
  farmVisitHours: varchar("farm_visit_hours", { length: 50 }),
  status: tinyint("status"),
  createdAt: timestamp("date_created").defaultNow(),
  modifiedAt: timestamp("date_modified").defaultNow().onUpdateNow(),
});

export type NewFarm = typeof farms.$inferInsert;
