import { NextRequest, NextResponse } from "next/server";
import { getSingleProduct } from "@/data-access/product";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const result = await getSingleProduct(Number(id));
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products", success: false },
      { status: 500 },
    );
  }
}
