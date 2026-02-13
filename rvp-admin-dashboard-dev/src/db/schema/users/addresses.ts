import { sql } from "drizzle-orm";
import {
  double,
  int,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const addresses = mysqlTable("addresses", {
  id: int().primaryKey().autoincrement(),
  formatted: varchar({ length: 200 }),
  pincode: int(),
  houseNumber: varchar("houseno", { length: 20 }),
  floor: varchar({ length: 30 }),
  building: varchar({ length: 100 }),
  locality: varchar({ length: 100 }),
  landmark: varchar({ length: 100 }),
  type: varchar({ length: 10 }),
  latMap: text("lat_map"),
  longMap: text("long_map"),
  city: varchar({ length: 100 }).notNull(),
  regionId: int("region_id"),
  dateCreated: timestamp("date_created").default(sql`CURRENT_TIMESTAMP`),
  dateModified: timestamp("date_modified").onUpdateNow(),
  cityId: int("city_id"),
  name: varchar({ length: 45 }),
  email: varchar({ length: 45 }),
  mobile: double(),
});

export type NewAddress = typeof addresses.$inferInsert;
