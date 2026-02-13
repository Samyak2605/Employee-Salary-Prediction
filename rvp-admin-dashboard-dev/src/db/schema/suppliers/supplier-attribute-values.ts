import { int, mysqlTable, primaryKey, varchar } from "drizzle-orm/mysql-core";
import { suppliers } from "./suppliers";
import { supplierAttributes } from "./supplier-attributes";

export const supplierAttributeValues = mysqlTable(
  "supplier_attribute_values",
  {
    supplierId: int("supplier_id")
      .notNull()
      .references(() => suppliers.id),
    attributeId: int("attribute_id")
      .notNull()
      .references(() => supplierAttributes.attributeId),
    attributeValue: varchar("attribute_value", { length: 255 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.supplierId, table.attributeId] })],
);

export type SupplierAttributesValues =
  typeof supplierAttributeValues.$inferInsert;
