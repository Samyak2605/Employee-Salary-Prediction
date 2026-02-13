"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import { users } from "@/db/schema/users/users";
import { NewVacation, vacations } from "@/db/schema/users/vacations";
import { VacationFormData } from "@/form-schemas/vacation";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addVacation(data: VacationFormData) {
  try {
    await checkPermission("vacation", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add vacations",
    };
  }

  try {
    await verifySession();

    const db = await getDb();

    // Find user by mobile number
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.mobile, data.mobile))
      .limit(1);

    if (!user) {
      return {
        success: false,
        message: "User not found with this mobile number",
      };
    }

    // Generate vacation dates array (dates between start and end)
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const vacationDatesArray: string[] = [];

    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      vacationDatesArray.push(currentDate.toISOString().split("T")[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const vacation: NewVacation = {
      userId: user.id,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      vacationDates: JSON.stringify(vacationDatesArray),
      createdAt: new Date(),
      isEnd: data.status === "completed" ? 1 : 0,
      reason: data.reason,
      status: data.status as "scheduled" | "canceled" | "completed",
    };

    // Insert vacation record
    await db.insert(vacations).values(vacation);

    // Revalidate the vacation history data
    revalidatePath("/api/dashboard-statistics?action=vacation");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Vacation added successfully",
    };
  } catch (error) {
    console.error("Error adding vacation:", error);
    return {
      success: false,
      message: "Failed to add vacation. Please try again.",
    };
  }
}
