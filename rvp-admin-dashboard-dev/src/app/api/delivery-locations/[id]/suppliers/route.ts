import { getSuppliersByLocation } from "@/data-access/delivery-locations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: locationId } = await params;

  try {
    const result = await getSuppliersByLocation(Number(locationId));
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching assigned suppliers:", error);
    return NextResponse.json(
      { error: "Failed to fetch assigned suppliers", success: false },
      { status: 500 },
    );
  }
}
