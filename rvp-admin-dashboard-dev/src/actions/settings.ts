"use server";

import { getDb } from "@/db";
import { NewSettings, settings } from "@/db/schema/misc/settings";
import { SettingsFormType } from "@/form-schemas/settings";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkPermission } from "@/data-access/admin";

export async function updateSettings(formData: SettingsFormType) {
  try {
    await checkPermission("settings", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit settings",
    };
  }

  try {
    const db = await getDb();

    const setting: Partial<NewSettings> = {
      signupCredit: formData.signupCreditAmount,
      referCredit: formData.referralCreditAmount,
      proximityRadiusKm: formData.proximityRadius.toString(),
      minOrderForProductRating: formData.minimumOrdersForProductRating,
      minOrderForSupplierRating: formData.minimumOrdersForSupplierRating,
      minOrderForTesting: formData.minimumOrderAmountForTesting,
      reviewCredit: formData.reviewCreditPerOrder,
      maxReviewCreditPerTransaction:
        formData.maxReviewCreditPerTransaction.toString(),
      maxCreditPerTransaction: formData.maxCreditPerTransaction.toString(),
    };

    await db.update(settings).set(setting).where(eq(settings.id, 1));

    revalidatePath("/settings");
    revalidatePath("/api/settings");

    return { success: true, message: "Settings updated successfully" };
  } catch (error) {
    console.error("Failed to edit settings:", error);
    return { success: false, message: "Failed to edit settings" };
  }
}
