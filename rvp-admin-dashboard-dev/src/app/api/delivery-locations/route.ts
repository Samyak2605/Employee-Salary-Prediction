import { getDeliveryLocations } from "@/data-access/delivery-locations";
import { DeliveryLocation } from "@/db/schema/location/delivery-locations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = new URL(req.url).searchParams;
  const status = searchParams.get("status");

  const allowedStatus = ["pending_review", "confirmed"];

  if (status && !allowedStatus.includes(status)) {
    return NextResponse.json(
      { error: "Invalid status", success: false },
      { status: 404 },
    );
  }

  try {
    const result = await getDeliveryLocations(
      status as DeliveryLocation["status"],
    );
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching delivery locations:", error);
    return NextResponse.json(
      { error: "Failed to fetch delivery locations", success: false },
      { status: 500 },
    );
  }
}
