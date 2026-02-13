import { Coupon, ApiCoupon } from "@/types/coupon";
import { resolveImageURL } from "@/lib/utils";

export async function fetchCoupons(): Promise<Coupon[]> {
  try {
    const res = await fetch("/api/coupons");
    if (!res.ok) throw new Error("Failed to fetch coupons");

    const result = await res.json();
    console.log("✅ Coupons API Data:", result);

    if (!result?.data?.length) return [];

    return result.data.map((item: ApiCoupon) => ({
      id: item.id,
      image: resolveImageURL(item.image) || "/placeholder-coupon.png",

      title: item.title,
      code: item.code,
      description: item.description,

      startDate: item.startDate || "",
      endDate: item.endDate || "",

      /** map backend type ("fixed" | "percent") to frontend type */
      type: item.type?.toUpperCase() || "NOT GIVEN",
      amountType: item.type === "percent" ? "percent" : "flat",

      /** numeric fields */
      amount: Number(item.value) || 0,
      minOrderAmount: item.minAmount || 0,
      maxDiscountAmount: Number(item.maxDiscount) || 0,
      limitPerCustomer: item.limitPerUser ?? 0,

      /** status as 0 | 1 */
      status: item.status === 1 ? 1 : 0,

      /** optional usage count */
      usageCount: 0,
    }));
  } catch (err) {
    console.error("❌ fetchCoupons error:", err);
    return [];
  }
}

export async function fetchCouponById(couponId: number): Promise<ApiCoupon | null> {
  try {
    const res = await fetch(`/api/coupons/${couponId}`);
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error("Failed to fetch coupon");
    }

    const result = await res.json();
    if (!result.success || !result.data) return null;

    return result.data;
  } catch (err) {
    console.error("❌ fetchCouponById error:", err);
    return null;
  }
}