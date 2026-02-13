import { adminRoles } from "@/db/schema/admin/admin-roles";
import { adminUsers } from "@/db/schema/admin/admin-users";
import { adminPermissions } from "@/db/schema/admin/admin-permissions";
import { adminRolePermissions } from "@/db/schema/admin/admin-role-permissions";

// Types inferred from schema
export type AdminRole = typeof adminRoles.$inferSelect;
export type NewAdminRole = typeof adminRoles.$inferInsert;

export type AdminUser = typeof adminUsers.$inferSelect;
export type NewAdminUser = typeof adminUsers.$inferInsert;

export type AdminPermission = typeof adminPermissions.$inferSelect;
export type NewAdminPermission = typeof adminPermissions.$inferInsert;

export type AdminRolePermission = typeof adminRolePermissions.$inferSelect;
export type NewAdminRolePermission = typeof adminRolePermissions.$inferInsert;

// Extended types for UI
export type UserWithRole = AdminUser & {
  role: AdminRole;
};

export type RoleWithPermissions = AdminRole & {
  permissions: AdminPermission[];
};

// Permission structure for form
export type PermissionFormData = {
  view: string[];
  add: string[];
  edit: string[];
  delete: string[];
};

export type AddRoleFormData = {
  label: string;
  permissions: PermissionFormData;
};

export type AddUserFormData = {
  username: string;
  password: string;
  roleId: number;
};

