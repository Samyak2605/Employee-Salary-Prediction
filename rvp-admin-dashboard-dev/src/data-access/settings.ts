import { getDb } from "@/db";
import { settings } from "@/db/schema/misc/settings";
import { sql } from "drizzle-orm";
import "server-only";
import { checkPermission } from "./admin";

export async function getSettings() {
  await checkPermission("settings", "view");
  
  const db = await getDb();

  const result = await db
    .select({
      signupCreditAmount: settings.signupCredit,
      referralCreditAmount: settings.referCredit,
      proximityRadius: sql<number>`CAST(${settings.proximityRadiusKm} AS DECIMAL(5,2))`,
      minimumOrdersForProductRating: settings.minOrderForProductRating,
      minimumOrdersForSupplierRating: settings.minOrderForSupplierRating,
      minimumOrderAmountForTesting: settings.minOrderForTesting,
      reviewCreditPerOrder: settings.reviewCredit,
      maxReviewCreditPerTransaction: sql<number>`CAST(${settings.maxReviewCreditPerTransaction} AS DECIMAL(10,2))`,
      maxCreditPerTransaction: sql<number>`CAST(${settings.maxCreditPerTransaction} AS DECIMAL(10,2))`,
    })
    .from(settings);

  return result[0];
}
