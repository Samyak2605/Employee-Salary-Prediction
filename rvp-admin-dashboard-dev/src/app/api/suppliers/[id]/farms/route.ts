import { getSupplierFrams } from "@/data-access/suppliers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const result = await getSupplierFrams(Number(id));
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching supplier farms:", error);
    return NextResponse.json(
      { error: "Failed to fetch supplier farms", success: false },
      { status: 500 },
    );
  }
}
