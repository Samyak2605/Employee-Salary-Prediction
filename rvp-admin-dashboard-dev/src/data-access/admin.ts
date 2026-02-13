import "server-only";

import { auth } from "@/auth";
import { getDb } from "@/db";
import { adminPermissions } from "@/db/schema/admin/admin-permissions";
import { adminRolePermissions } from "@/db/schema/admin/admin-role-permissions";
import { adminRoles } from "@/db/schema/admin/admin-roles";
import { adminUsers } from "@/db/schema/admin/admin-users";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import bcrypt from "bcryptjs";

export const verifySession = cache(async () => {
  const session = await auth();
  if (!session || !session.user) redirect("/login");
  return session.user;
});

/**
 * Check if the current user has a specific permission
 * @param pageId - The page/resource ID (e.g., 'suppliers', 'products', 'banners')
 * @param action - The action type ('view', 'add', 'edit', 'delete')
 * @throws Error if user doesn't have permission
 */
export async function checkPermission(
  pageId: string,
  action: string,
): Promise<void> {
  const user = await verifySession();

  if (!user.permissions || !Array.isArray(user.permissions)) {
    throw new Error("You do not have permission to perform this action");
  }

  const requiredPermission = `${pageId}_${action}`;
  const hasPermission = user.permissions.includes(requiredPermission);
  if (!hasPermission) {
    const actionName =
      action === "view"
        ? "view"
        : action === "add"
          ? "add"
          : action === "edit"
            ? "edit"
            : "delete";
    throw new Error(`You do not have permission to ${actionName} ${pageId}`);
  }
}

export async function getUser(username: string, password: string) {
  try {
    const db = await getDb();

    // First, get user with password to verify
    const userResult = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        email: adminUsers.email,
        password: adminUsers.password,
        roleId: adminUsers.roleId,
      })
      .from(adminUsers)
      .where(eq(adminUsers.username, username))
      .limit(1);

    if (userResult.length === 0) return null;

    const user = userResult[0];
    const storedPassword = user.password;

    // Verify password - support both plain text (backward compatibility) and bcrypt hashed
    const isPasswordValid =
      storedPassword === password ||
      (await bcrypt.compare(password, storedPassword).catch(() => false));

    if (!isPasswordValid) return null;

    // If password is valid, get user with roles and permissions
    const result = await db
      .select({
        id: adminUsers.id,
        role: adminRoles.label,
        username: adminUsers.username,
        email: adminUsers.email,
        permissions: adminPermissions.label,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, user.id))
      .innerJoin(adminRoles, eq(adminRoles.id, adminUsers.roleId))
      .innerJoin(
        adminRolePermissions,
        eq(adminRolePermissions.roleId, adminUsers.roleId),
      )
      .innerJoin(
        adminPermissions,
        eq(adminPermissions.id, adminRolePermissions.permissionId),
      );

    if (result.length === 0) return null;

    const permissions = result.map((row) => row.permissions);

    return {
      userId: result[0].id,
      username: result[0].username,
      email: result[0].email,
      role: result[0].role,
      permissions,
    };
  } catch (error) {
    console.error("Error fetching user:", error);
    throw new Error("Failed to fetch user");
  }
}
