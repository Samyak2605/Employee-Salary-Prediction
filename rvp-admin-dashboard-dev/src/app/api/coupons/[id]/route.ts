import { getSingleCoupon } from "@/data-access/coupon";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const coupon = await getSingleCoupon(Number(id));
    return NextResponse.json({ data: coupon, success: true });
  } catch (error) {
    console.error("Error fetching coupon:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message, success: false },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch coupon", success: false },
      { status: 500 },
    );
  }
}
