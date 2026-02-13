"use server";

import { auth, signOut } from "@/auth";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema/admin/admin-users";
import { ChangePasswordFormType } from "@/form-schemas/change-password";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function changePassword(
  data: ChangePasswordFormType
): Promise<{ success: boolean; message: string }> {
  try {
    const session = await auth();
    if (!session?.user?.userId) {
      return {
        success: false,
        message: "You must be logged in to change your password",
      };
    }

    const db = await getDb();
    const userId = session.user.userId;

    // Get current user with password
    const user = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        password: adminUsers.password,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1);

    if (user.length === 0) {
      return {
        success: false,
        message: "User not found",
      };
    }

    const currentPasswordHash = user[0].password;

    // Verify old password
    // Support both plain text (backward compatibility) and hashed passwords
    const isPasswordValid =
      currentPasswordHash === data.oldPassword ||
      (await bcrypt.compare(data.oldPassword, currentPasswordHash));

    if (!isPasswordValid) {
      return {
        success: false,
        message: "Current password is incorrect",
      };
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    // Update password
    await db
      .update(adminUsers)
      .set({ password: hashedPassword })
      .where(eq(adminUsers.id, userId));

    // Sign out the user after password change
    await signOut({ redirect: false });

    return {
      success: true,
      message: "Password changed successfully. Please login with your new password.",
    };
  } catch (error) {
    console.error("Error changing password:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to change password",
    };
  }
}

