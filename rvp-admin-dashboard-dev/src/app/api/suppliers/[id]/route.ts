import { getSupplier } from "@/data-access/suppliers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: supplierIdParam } = await params;
  const supplierId = Number(supplierIdParam);

  if (Number.isNaN(supplierId)) {
    return NextResponse.json({
      success: true,
      message: "Invalid supplier Id",
    });
  }

  try {
    const result = await getSupplier(supplierId);
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching supplier:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message, success: false },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch supplier", success: false },
      { status: 500 },
    );
  }
}
