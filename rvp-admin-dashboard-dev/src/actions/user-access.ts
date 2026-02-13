"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import { adminRoles } from "@/db/schema/admin/admin-roles";
import { adminUsers } from "@/db/schema/admin/admin-users";
import { adminPermissions } from "@/db/schema/admin/admin-permissions";
import { adminRolePermissions } from "@/db/schema/admin/admin-role-permissions";
import { AddRoleFormData, AddUserFormData } from "@/form-schemas/user-access";
import { eq, or, and, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export interface ActionResponse {
  success: boolean;
  message: string;
}

// Helper function to convert page/action to permission label
function getPermissionLabel(pageId: string, action: string): string {
  return `${pageId}_${action}`;
}

// Helper function to get or create permission
async function getOrCreatePermission(
  db: Awaited<ReturnType<typeof getDb>>,
  label: string
): Promise<number> {
  // Check if permission exists
  const existing = await db
    .select()
    .from(adminPermissions)
    .where(eq(adminPermissions.label, label))
    .limit(1);

  if (existing.length > 0) {
    return existing[0].id;
  }

  // Create new permission
  const [result] = await db
    .insert(adminPermissions)
    .values({ label });
  
  return result.insertId;
}

// Add Role Action
export async function addRole(formData: AddRoleFormData): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "add");
    const db = await getDb();

    // Check if role already exists
    const existingRole = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.label, formData.label))
      .limit(1);

    if (existingRole.length > 0) {
      return {
        success: false,
        message: "Role with this name already exists",
      };
    }

    // Create the role
    const [roleResult] = await db
      .insert(adminRoles)
      .values({
        label: formData.label,
      });

    const roleId = roleResult.insertId;

    // Process permissions
    const permissionIds: number[] = [];

    // Process view permissions
    for (const pageId of formData.permissions.view) {
      const label = getPermissionLabel(pageId, "view");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process add permissions
    for (const pageId of formData.permissions.add) {
      const label = getPermissionLabel(pageId, "add");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process edit permissions
    for (const pageId of formData.permissions.edit) {
      const label = getPermissionLabel(pageId, "edit");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process delete permissions
    for (const pageId of formData.permissions.delete) {
      const label = getPermissionLabel(pageId, "delete");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Insert role-permission relationships
    if (permissionIds.length > 0) {
      await db.insert(adminRolePermissions).values(
        permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        }))
      );
    }

    revalidatePath("/user-access");

    return {
      success: true,
      message: "Role added successfully",
    };
  } catch (error) {
    console.error("Failed to add role:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to add role",
    };
  }
}

// Add User Action
export async function addUser(formData: AddUserFormData): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "add");
    const db = await getDb();

    // Check if user already exists (by username or email)
    const existingUser = await db
      .select()
      .from(adminUsers)
      .where(
        or(
          eq(adminUsers.username, formData.username),
          eq(adminUsers.email, formData.email)
        )
      )
      .limit(1);

    if (existingUser.length > 0) {
      return {
        success: false,
        message: "User with this username or email already exists",
      };
    }

    // Verify role exists
    const role = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.id, formData.roleId))
      .limit(1);

    if (role.length === 0) {
      return {
        success: false,
        message: "Invalid role selected",
      };
    }

    // Create the user
    await db.insert(adminUsers).values({
      username: formData.username,
      email: formData.email,
      password: formData.password, // In production, hash this password
      roleId: formData.roleId,
    });

    revalidatePath("/user-access");

    return {
      success: true,
      message: "User added successfully",
    };
  } catch (error) {
    console.error("Failed to add user:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to add user",
    };
  }
}

// Get all users with their roles
export async function getUsers() {
  try {
    await checkPermission("user-access", "view");
    const db = await getDb();

    const users = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        email: adminUsers.email,
        password: adminUsers.password,
        roleId: adminUsers.roleId,
        role: {
          id: adminRoles.id,
          label: adminRoles.label,
        },
      })
      .from(adminUsers)
      .innerJoin(adminRoles, eq(adminUsers.roleId, adminRoles.id));

    return {
      success: true,
      data: users.map((user) => ({
        id: user.id,
        name: user.username,
        email: user.email,
        role: user.role.label,
        roleId: user.roleId,
      })),
    };
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : "Failed to fetch users",
    };
  }
}

// Get all roles with permissions
export async function getRoles() {
  try {
    await checkPermission("user-access", "view");
    const db = await getDb();

    const roles = await db.select().from(adminRoles);

    // Fetch permissions for each role
    const rolesWithPermissions = await Promise.all(
      roles.map(async (role) => {
        const rolePermissions = await db
          .select({
            permissionLabel: adminPermissions.label,
          })
          .from(adminRolePermissions)
          .innerJoin(
            adminPermissions,
            eq(adminPermissions.id, adminRolePermissions.permissionId)
          )
          .where(eq(adminRolePermissions.roleId, role.id));

        return {
          id: role.id,
          label: role.label,
          permissions: rolePermissions.map((rp) => rp.permissionLabel),
        };
      })
    );

    return {
      success: true,
      data: rolesWithPermissions,
    };
  } catch (error) {
    console.error("Failed to fetch roles:", error);
    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : "Failed to fetch roles",
    };
  }
}

// Get single role with permissions by ID
export async function getRoleById(roleId: number) {
  try {
    await checkPermission("user-access", "view");
    const db = await getDb();

    const [role] = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.id, roleId))
      .limit(1);

    if (!role) {
      return {
        success: false,
        data: null,
        message: "Role not found",
      };
    }

    // Fetch permissions for this role
    const rolePermissions = await db
      .select({
        permissionLabel: adminPermissions.label,
      })
      .from(adminRolePermissions)
      .innerJoin(
        adminPermissions,
        eq(adminPermissions.id, adminRolePermissions.permissionId)
      )
      .where(eq(adminRolePermissions.roleId, roleId));

    // Parse permissions into view/add/edit/delete arrays
    const permissions = {
      view: [] as string[],
      add: [] as string[],
      edit: [] as string[],
      delete: [] as string[],
    };

    rolePermissions.forEach((rp) => {
      const label = rp.permissionLabel;
      const parts = label.split("_");
      if (parts.length === 2) {
        const [pageId, action] = parts;
        if (action === "view" && permissions.view) {
          permissions.view.push(pageId);
        } else if (action === "add" && permissions.add) {
          permissions.add.push(pageId);
        } else if (action === "edit" && permissions.edit) {
          permissions.edit.push(pageId);
        } else if (action === "delete" && permissions.delete) {
          permissions.delete.push(pageId);
        }
      }
    });

    return {
      success: true,
      data: {
        id: role.id,
        label: role.label,
        permissions,
      },
    };
  } catch (error) {
    console.error("Failed to fetch role:", error);
    return {
      success: false,
      data: null,
      message: error instanceof Error ? error.message : "Failed to fetch role",
    };
  }
}

// Get single user by ID
export async function getUserById(userId: number) {
  try {
    await checkPermission("user-access", "view");
    const db = await getDb();

    const [user] = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        email: adminUsers.email,
        roleId: adminUsers.roleId,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1);

    if (!user) {
      return {
        success: false,
        data: null,
        message: "User not found",
      };
    }

    return {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        roleId: user.roleId,
      },
    };
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return {
      success: false,
      data: null,
      message: error instanceof Error ? error.message : "Failed to fetch user",
    };
  }
}

// Get users by role ID
export async function getUsersByRole(roleId: number) {
  try {
    await checkPermission("user-access", "view");
    const db = await getDb();

    const users = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        email: adminUsers.email,
        roleId: adminUsers.roleId,
      })
      .from(adminUsers)
      .where(eq(adminUsers.roleId, roleId));

    return {
      success: true,
      data: users.map((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
      })),
    };
  } catch (error) {
    console.error("Failed to fetch users by role:", error);
    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : "Failed to fetch users by role",
    };
  }
}

// Update Role Action
export async function updateRole(roleId: number, formData: AddRoleFormData): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "edit");
    const db = await getDb();

    // Check if role exists
    const [existingRole] = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.id, roleId))
      .limit(1);

    if (!existingRole) {
      return {
        success: false,
        message: "Role not found",
      };
    }

    // Check if role name already exists for a different role
    const duplicateRole = await db
      .select()
      .from(adminRoles)
      .where(and(
        eq(adminRoles.label, formData.label),
        ne(adminRoles.id, roleId)
      ))
      .limit(1);

    if (duplicateRole.length > 0) {
      return {
        success: false,
        message: "Role with this name already exists",
      };
    }

    // Update the role
    await db
      .update(adminRoles)
      .set({
        label: formData.label,
      })
      .where(eq(adminRoles.id, roleId));

    // Delete existing permissions
    await db
      .delete(adminRolePermissions)
      .where(eq(adminRolePermissions.roleId, roleId));

    // Process and add new permissions
    const permissionIds: number[] = [];

    // Process view permissions
    for (const pageId of formData.permissions.view) {
      const label = getPermissionLabel(pageId, "view");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process add permissions
    for (const pageId of formData.permissions.add) {
      const label = getPermissionLabel(pageId, "add");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process edit permissions
    for (const pageId of formData.permissions.edit) {
      const label = getPermissionLabel(pageId, "edit");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Process delete permissions
    for (const pageId of formData.permissions.delete) {
      const label = getPermissionLabel(pageId, "delete");
      const permissionId = await getOrCreatePermission(db, label);
      permissionIds.push(permissionId);
    }

    // Insert new role-permission relationships
    if (permissionIds.length > 0) {
      await db.insert(adminRolePermissions).values(
        permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        }))
      );
    }

    revalidatePath("/user-access");

    console.log("Role updated successfully:", {
      roleId,
      label: formData.label,
      permissionsCount: {
        view: formData.permissions.view.length,
        add: formData.permissions.add.length,
        edit: formData.permissions.edit.length,
        delete: formData.permissions.delete.length,
      },
    });

    return {
      success: true,
      message: "Role updated successfully",
    };
  } catch (error) {
    console.error("Failed to update role:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to update role";
    console.error("Update role error details:", {
      roleId,
      formData,
      error: errorMessage,
    });
    return {
      success: false,
      message: errorMessage,
    };
  }
}

// Update User Action
export async function updateUser(userId: number, formData: AddUserFormData): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "edit");
    const db = await getDb();

    // Check if user exists
    const [existingUser] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1);

    if (!existingUser) {
      return {
        success: false,
        message: "User not found",
      };
    }

    // Check if username or email already exists for a different user
    const duplicateUser = await db
      .select()
      .from(adminUsers)
      .where(
        and(
          or(
            eq(adminUsers.username, formData.username),
            eq(adminUsers.email, formData.email)
          ),
          ne(adminUsers.id, userId)
        )
      )
      .limit(1);

    if (duplicateUser.length > 0) {
      return {
        success: false,
        message: "User with this username or email already exists",
      };
    }

    // Verify role exists
    const role = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.id, formData.roleId))
      .limit(1);

    if (role.length === 0) {
      return {
        success: false,
        message: "Invalid role selected",
      };
    }

    // Update the user - only update password if provided
    const updateData: {
      username: string;
      email: string;
      password?: string;
      roleId: number;
    } = {
      username: formData.username,
      email: formData.email,
      roleId: formData.roleId,
    };

    // Only update password if it's provided and not empty
    if (formData.password && formData.password.trim() !== "") {
      updateData.password = formData.password; // In production, hash this password
    }

    await db
      .update(adminUsers)
      .set(updateData)
      .where(eq(adminUsers.id, userId));

    revalidatePath("/user-access");

    console.log("User updated successfully:", {
      userId,
      username: formData.username,
      email: formData.email,
      roleId: formData.roleId,
    });

    return {
      success: true,
      message: "User updated successfully",
    };
  } catch (error) {
    console.error("Failed to update user:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to update user";
    console.error("Update user error details:", {
      userId,
      formData,
      error: errorMessage,
    });
    return {
      success: false,
      message: errorMessage,
    };
  }
}

// Delete user
export async function deleteUser(userId: number): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "delete");

    const db = await getDb();

    await db.delete(adminUsers).where(eq(adminUsers.id, userId));

    revalidatePath("/user-access");

    return {
      success: true,
      message: "User deleted successfully",
    };
  } catch (error) {
    console.error("Failed to delete user:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete user",
    };
  }
}

// Delete role
export async function deleteRole(roleId: number): Promise<ActionResponse> {
  try {
    await checkPermission("user-access", "delete");

    const db = await getDb();

    // Check if role exists
    const [existingRole] = await db
      .select()
      .from(adminRoles)
      .where(eq(adminRoles.id, roleId))
      .limit(1);

    if (!existingRole) {
      return {
        success: false,
        message: "Role not found",
      };
    }

    // Check if there are users with this role
    const usersWithRole = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.roleId, roleId))
      .limit(1);

    if (usersWithRole.length > 0) {
      return {
        success: false,
        message: "Cannot delete role. There are users assigned to this role. Please reassign or delete those users first.",
      };
    }

    // Delete role-permission relationships first
    await db
      .delete(adminRolePermissions)
      .where(eq(adminRolePermissions.roleId, roleId));

    // Delete the role
    await db.delete(adminRoles).where(eq(adminRoles.id, roleId));

    revalidatePath("/user-access");

    return {
      success: true,
      message: "Role deleted successfully",
    };
  } catch (error) {
    console.error("Failed to delete role:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete role",
    };
  }
}

