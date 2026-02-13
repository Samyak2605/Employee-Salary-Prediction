"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { farmVisits, NewFarmVisit } from "@/db/schema/farms/farm-visits";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { NewUserRequest, userRequests } from "@/db/schema/users/user-requests";
import { revalidatePath } from "next/cache";

export async function changeFarmVisitsStatus(
  farmVisitId: number,
  status: NewFarmVisit["status"],
) {
  try {
    await checkPermission("dashboard", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit dashboard",
    };
  }

  try {
    await verifySession();

    const db = await getDb();
    await db
      .update(farmVisits)
      .set({ status: status })
      .where(eq(farmVisits.id, farmVisitId));

    revalidatePath("/api/dashboard-statistics?action=farm_visit");

    return { success: true, message: "Farm visit status updated successfully" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to update farm visit status" };
  }
}

export async function changeMilkTestingStatus(
  milkTestingId: number,
  status: NewUserRequest["requestStatus"],
) {
  try {
    await checkPermission("dashboard", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit dashboard",
    };
  }

  try {
    await verifySession();

    const db = await getDb();
    await db
      .update(userRequests)
      .set({ requestStatus: status })
      .where(eq(userRequests.id, milkTestingId));

    revalidatePath("/api/dashboard-statistics?action=milk_test");

    return {
      success: true,
      message: "Milk testing status updated successfully",
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Failed to update milk testing status",
    };
  }
}
