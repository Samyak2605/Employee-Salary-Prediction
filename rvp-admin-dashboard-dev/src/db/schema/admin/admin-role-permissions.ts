import { int, mysqlTable, primaryKey } from "drizzle-orm/mysql-core";

export const adminRolePermissions = mysqlTable(
  "admin_role_permissions",
  {
    roleId: int("role_id", { unsigned: true }).notNull(),
    permissionId: int("permission_id", { unsigned: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })],
);
