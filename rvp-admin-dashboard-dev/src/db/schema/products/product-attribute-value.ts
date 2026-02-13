import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";
import { products } from "./products";
import { productAttributes } from "./product-attributes";

export const productAttributeValues = mysqlTable("product_attribute_values", {
  productId: int("product_id").references(() => products.id),
  attributeId: int("attribute_id")
    .notNull()
    .references(() => productAttributes.attributeId),
  attributeValue: varchar("attribute_value", { length: 255 }).notNull(),
});

export type NewProductAttributeValues =
  typeof productAttributeValues.$inferInsert;
