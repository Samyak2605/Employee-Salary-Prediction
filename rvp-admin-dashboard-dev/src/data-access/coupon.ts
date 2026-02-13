import "server-only";

import { getDb } from "@/db";
import { coupons } from "@/db/schema/orders/coupon";
import { verifySession, checkPermission } from "./admin";
import { desc, eq } from "drizzle-orm";

export async function getCoupons() {
  await checkPermission("coupons", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: coupons.id,
      image: coupons.image,
      status: coupons.status,
      description: coupons.description,
      value: coupons.value,
      code: coupons.code,
      title: coupons.title,
      minAmount: coupons.minAmount,
      type: coupons.couponType,
      maxDiscount: coupons.maxDiscount,
      startDate: coupons.startDate,
      endDate: coupons.endDate,
      limitPerUser: coupons.limitPerUser,
      catId: coupons.catId,
    })
    .from(coupons)
    .orderBy(desc(coupons.id));
  return result;
}

export async function getSingleCoupon(couponId: number) {
  await checkPermission("coupons", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: coupons.id,
      image: coupons.image,
      status: coupons.status,
      description: coupons.description,
      value: coupons.value,
      code: coupons.code,
      title: coupons.title,
      minAmount: coupons.minAmount,
      type: coupons.couponType,
      maxDiscount: coupons.maxDiscount,
      startDate: coupons.startDate,
      endDate: coupons.endDate,
      limitPerUser: coupons.limitPerUser,
      catId: coupons.catId,
    })
    .from(coupons)
    .where(eq(coupons.id, couponId));

  if (result.length === 0) throw new Error("Coupon not found");

  return result[0];
}
