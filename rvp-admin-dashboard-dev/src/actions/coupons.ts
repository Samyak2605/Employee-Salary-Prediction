"use server";

import type { CouponForm, EditCouponFormOutput } from "@/form-schemas/coupon";
import { uploadImage } from "./s3-image";
import { getDb } from "@/db";
import { coupons, NewCoupon } from "@/db/schema/orders/coupon";
import { eq } from "drizzle-orm";
import { verifySession, checkPermission } from "@/data-access/admin";

export async function addCoupon(data: CouponForm) {
  try {
    await checkPermission("coupons", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add coupons",
    };
  }

  try {
    const imageURL = await uploadImage(data.img, "devTest");

    const coupon: NewCoupon = {
      title: data.title,
      code: data.code,
      image: imageURL,
      value: data.amount,
      status: Number(data.status),
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      description: data.description,
      couponType: data.amountType,
      minAmount: Number(data.minOrderAmount),
      maxDiscount: data.maxDiscountAmount,
      limitPerUser: Number(data.limitPerCustomer),
    };

    const db = await getDb();
    await db.insert(coupons).values(coupon);

    return { success: true, message: "Coupon added successfully" };
  } catch (error) {
    console.error("Error adding coupon:", error);
    return { success: false, message: "Failed to add coupon" };
  }
}

export async function updateCoupon(
  couponId: number,
  data: EditCouponFormOutput,
) {
  try {
    await checkPermission("coupons", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit coupons",
    };
  }

  try {
    let imageURL = "";
    if (data.img instanceof File) {
      imageURL = await uploadImage(data.img, "devTest");
    }

    const coupon: NewCoupon = {
      title: data.title,
      code: data.code,
      image: imageURL ?? data.img,
      value: data.amount,
      status: Number(data.status),
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      description: data.description,
      couponType: data.amountType,
      minAmount: Number(data.minOrderAmount),
      maxDiscount: data.maxDiscountAmount,
      limitPerUser: Number(data.limitPerCustomer),
    };

    const db = await getDb();
    await db.update(coupons).set(coupon).where(eq(coupons.id, couponId));

    return { success: true, message: "Coupon updated successfully" };
  } catch (error) {
    console.error("Error updating coupon:", error);
    return { success: false, message: "Failed to update coupon" };
  }
}

export async function changeCouponStatus(couponId: number, status: 0 | 1) {
  try {
    await checkPermission("coupons", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit coupons",
    };
  }

  try {
    const db = await getDb();
    await db.update(coupons).set({ status }).where(eq(coupons.id, couponId));

    return { success: true, message: "Status updated successfully" };
  } catch (error) {
    console.error("Error changing status:", error);
    return { success: false, message: "Failed to change status" };
  }
}

export async function deleteCoupon(couponId: number) {
  try {
    await checkPermission("coupons", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete coupons",
    };
  }

  try {
    const db = await getDb();
    await db.delete(coupons).where(eq(coupons.id, couponId));

    return { success: true, message: "Coupon deleted successfully" };
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return { success: false, message: "Failed to delete coupon" };
  }
}
