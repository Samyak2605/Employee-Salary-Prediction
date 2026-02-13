import { mysqlTable, int, timestamp } from "drizzle-orm/mysql-core";

export const supplierAddresses = mysqlTable("supplier_addresses", {
  id: int("id").primaryKey().autoincrement(),
  supplierId: int("supplier_id").notNull(),
  addressId: int("address_id").notNull(),
  dateCreated: timestamp("date_created")
    .notNull()
    .defaultNow(),
  dateModified: timestamp("date_modified")
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => new Date()),
});
