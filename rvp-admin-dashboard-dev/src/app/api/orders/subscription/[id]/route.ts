import { getSubscriptionOrderDetails } from "@/data-access/orders";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const order = await getSubscriptionOrderDetails(Number(id));

    return NextResponse.json({ data: order, success: true });
  } catch (error) {
    console.error("Error fetching order:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message, success: false },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Failed to fetch order", success: false },
      { status: 500 },
    );
  }
}
