import { getSupplierOrders } from "@/data-access/suppliers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const searchParams = new URL(req.url).searchParams;

  const page = Number(searchParams.get("page") ?? 1);
  const limit = Number(searchParams.get("limit") ?? 20);
  
  // Get dates from query params or use defaults
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  
  const from = fromParam 
    ? new Date(fromParam + "T00:00:00") // Set to start of day
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // fallback of 30 days
  
  const to = toParam
    ? new Date(toParam + "T23:59:59") // Set to end of day
    : new Date();

  try {
    const result = await getSupplierOrders({
      supplierId: Number(id),
      page,
      limit,
      from,
      to,
    });
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching supplier orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch supplier orders", success: false },
      { status: 500 },
    );
  }
}
