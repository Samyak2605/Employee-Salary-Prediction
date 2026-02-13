import { getSupplierAttributes } from "@/data-access/suppliers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const result = await getSupplierAttributes(Number(id));
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching supplier attributes:", error);
    return NextResponse.json(
      { error: "Failed to fetch supplier attributes", success: false },
      { status: 500 },
    );
  }
}
