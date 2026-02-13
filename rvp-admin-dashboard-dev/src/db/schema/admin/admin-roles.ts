import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const adminRoles = mysqlTable("admin_roles", {
  id: int({ unsigned: true }).primaryKey().autoincrement(),
  label: varchar({ length: 255 }).notNull(),
});
