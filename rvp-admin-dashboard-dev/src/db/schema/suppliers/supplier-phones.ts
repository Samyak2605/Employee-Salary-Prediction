import { sql } from "drizzle-orm";
import { int, mysqlTable, timestamp } from "drizzle-orm/mysql-core";
import { phones } from "./phones";
import { suppliers } from "./suppliers";

export const supplierPhones = mysqlTable("supplier_phones", {
  id: int().notNull().primaryKey().autoincrement(),
  supplierId: int("supplier_id")
    .notNull()
    .references(() => suppliers.id),
  phoneId: int("phone_id")
    .notNull()
    .references(() => phones.id),
  createdAt: timestamp("date_created").default(sql`CURRENT_TIMESTAMP`),
  modifiedAt: timestamp("date_modified")
    .default(sql`CURRENT_TIMESTAMP`)
    .onUpdateNow(),
});
