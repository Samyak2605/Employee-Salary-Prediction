import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const supplierAttributes = mysqlTable("supplier_attributes", {
  attributeId: int("attribute_id").primaryKey().autoincrement(),
  attributeName: varchar("attribute_name", { length: 255 }).notNull(),
});
