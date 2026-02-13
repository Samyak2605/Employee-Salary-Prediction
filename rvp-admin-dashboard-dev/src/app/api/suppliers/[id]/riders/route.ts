import { getRidersBySupplier } from "@/data-access/delivery-locations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: supplierId } = await params;

  try {
    const result = await getRidersBySupplier(Number(supplierId));
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching assigned riders:", error);
    return NextResponse.json(
      { error: "Failed to fetch assigned riders", success: false },
      { status: 500 },
    );
  }
}
