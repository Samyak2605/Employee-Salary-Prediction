import { int, mysqlTable, uniqueIndex } from "drizzle-orm/mysql-core";
import { deliveryLocations } from "../location/delivery-locations";
import { suppliers } from "./suppliers";

export const supplierDeliveryLocations = mysqlTable(
  "supplier_delivery_locations",
  {
    id: int("id").primaryKey().autoincrement(),
    supplierId: int("supplier_id")
      .notNull()
      .references(() => suppliers.id),
    deliveryLocationId: int("delivery_location_id")
      .notNull()
      .references(() => deliveryLocations.id),
  },
  (table) => ({
    // Unique constraint to prevent duplicate supplier-location mappings
    uniqueSupplierLocation: uniqueIndex("unique_supplier_location").on(
      table.supplierId,
      table.deliveryLocationId,
    ),
  }),
);
