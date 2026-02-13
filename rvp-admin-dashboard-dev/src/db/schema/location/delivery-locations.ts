import {
  mysqlTable,
  int,
  varchar,
  mysqlEnum,
  tinyint,
  datetime,
  index,
} from "drizzle-orm/mysql-core";
import { cities } from "./city";
import { sql } from "drizzle-orm";

export const deliveryLocations = mysqlTable(
  "delivery_locations",
  {
    id: int().autoincrement().primaryKey(),
    cityId: int("city_id")
      .notNull()
      .references(() => cities.id),
    pincode: varchar("pincode", { length: 10 }).notNull(),
    aptName: varchar("apt_name", { length: 100 }),
    status: mysqlEnum("status", ["confirmed", "pending_review"]).default(
      "confirmed",
    ),
    submittedByUser: tinyint("submitted_by_user").default(0),
    createdAt: datetime("created_at", { mode: "string" }).default(
      sql`CURRENT_TIMESTAMP`,
    ),
    updatedAt: datetime("updated_at", { mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("city_id").on(table.cityId)],
);

export type DeliveryLocation = typeof deliveryLocations.$inferSelect;
