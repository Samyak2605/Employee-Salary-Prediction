import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";
import { adminRoles } from "./admin-roles";

export const adminUsers = mysqlTable("admin_users", {
  id: int({ unsigned: true }).primaryKey().autoincrement(),
  username: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull(),
  password: varchar({ length: 255 }).notNull(),
  roleId: int("role_id", { unsigned: true })
    .notNull()
    .references(() => adminRoles.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
});
