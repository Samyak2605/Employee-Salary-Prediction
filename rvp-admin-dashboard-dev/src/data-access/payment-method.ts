import "server-only";

import { getDb } from "@/db";
import { paymentMethods } from "@/db/schema/orders/payment-method";
import { verifySession, checkPermission } from "./admin";
import { eq } from "drizzle-orm";

export async function getPaymentMethods() {
  await checkPermission("orders", "view");

  try {
    const db = await getDb();
    const result = await db
      .select({
        id: paymentMethods.id,
        title: paymentMethods.title,
        img: paymentMethods.img,
        attributes: paymentMethods.attributes,
        status: paymentMethods.status,
        subtitle: paymentMethods.subtitle,
        p_show: paymentMethods.p_show,
      })
      .from(paymentMethods)
      .where(eq(paymentMethods.status, 1));
    
    return result;
  } catch (error) {
    console.error("Error in getPaymentMethods:", error);
    // If table doesn't exist or has different structure, return empty array
    // This allows the app to continue working even if payment methods table is missing
    return [];
  }
}

export async function getPaymentMethodById(id: number) {
  await checkPermission("orders", "view");

  try {
    const db = await getDb();
    const result = await db
      .select({
        id: paymentMethods.id,
        title: paymentMethods.title,
        img: paymentMethods.img,
        attributes: paymentMethods.attributes,
        status: paymentMethods.status,
        subtitle: paymentMethods.subtitle,
        p_show: paymentMethods.p_show,
      })
      .from(paymentMethods)
      .where(eq(paymentMethods.id, id))
      .limit(1);

    if (result.length === 0) return null;
    return result[0];
  } catch (error) {
    console.error("Error in getPaymentMethodById:", error);
    return null;
  }
}

