import { int, mysqlTable } from "drizzle-orm/mysql-core";
import { riders } from "./riders";
import { suppliers } from "../suppliers/suppliers";

export const supplierRiderMappings = mysqlTable("tbl_supplier_rider_mappings", {
  id: int("id").primaryKey().autoincrement(),
  supplierId: int("supplier_id")
    .notNull()
    .references(() => suppliers.id),
  riderId: int("rider_id")
    .notNull()
    .references(() => riders.id),
});
