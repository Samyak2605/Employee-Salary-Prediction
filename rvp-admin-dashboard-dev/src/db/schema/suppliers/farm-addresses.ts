import { int, mysqlTable, timestamp } from "drizzle-orm/mysql-core";
import { addresses } from "../users/addresses";
import { farms } from "./farms";
import { suppliers } from "./suppliers";

export const farmAddresses = mysqlTable("farm_addresses", {
  id: int("id").autoincrement().primaryKey(),
  supplierId: int("supplier_id")
    .notNull()
    .references(() => suppliers.id),
  farmId: int("farm_id")
    .notNull()
    .references(() => farms.id),
  addressId: int("address_id")
    .notNull()
    .references(() => addresses.id),
  dateCreated: timestamp("date_created").defaultNow(),
  dateModified: timestamp("date_modified").defaultNow().onUpdateNow(),
});
