import { getCoupons } from "@/data-access/coupon";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const coupons = await getCoupons();
    return NextResponse.json({ data: coupons, success: true });
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return NextResponse.json(
      { error: "Failed to fetch coupons", success: false },
      { status: 500 },
    );
  }
}
