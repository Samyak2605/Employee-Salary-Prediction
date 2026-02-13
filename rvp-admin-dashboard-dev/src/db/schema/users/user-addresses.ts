import { int, mysqlTable } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { addresses } from "./addresses";

export const userAddresses = mysqlTable("user_addresses", {
  id: int().primaryKey().autoincrement(),
  userId: int("uid").references(() => users.id),
  addressId: int("address_id").references(() => addresses.id),
  deliveryGroupId: int("delivery_group_id"),
  deliveryLocationId: int("delivery_location_id"),
});
