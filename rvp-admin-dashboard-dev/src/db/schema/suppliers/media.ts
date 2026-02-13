import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const media = mysqlTable("media", {
  id: int("id").primaryKey().autoincrement(),
  imagePath: varchar("image_path", { length: 255 }).notNull(),
  description: text("description"),
  linkedEntityId: int("linked_entity_id"),
  linkedEntityType: mysqlEnum("linked_entity_type", [
    "Supplier",
    "Supplier_VID",
    "Supplier_Farm",
    "Supplier_Product",
    "User",
    "User_VID",
  ]),
  createdAt: timestamp("date_created").defaultNow(),
  modifiedAt: timestamp("date_modified").defaultNow().onUpdateNow(),
});
