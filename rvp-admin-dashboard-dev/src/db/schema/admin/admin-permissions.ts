import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const adminPermissions = mysqlTable("admin_permissions", {
  id: int({ unsigned: true }).primaryKey().autoincrement(),
  label: varchar({ length: 255 }).notNull(),
});
