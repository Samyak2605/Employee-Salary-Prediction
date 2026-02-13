import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const productAttributes = mysqlTable("product-attributes", {
  attributeId: int("attribute_id").primaryKey().autoincrement(),
  attributeName: varchar("attribute_name", { length: 255 }).notNull(),
});
