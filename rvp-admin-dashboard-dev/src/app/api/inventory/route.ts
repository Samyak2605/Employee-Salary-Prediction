import { getInventoryProducts } from "@/data-access/product";
import { StockStatus } from "@/types/inventory";
import { SortingOrder } from "@/types/order";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit")) || 20;
  const page = Number(searchParams.get("page")) || 1;

  const search = searchParams.get("search");
  const supplierId = Number(searchParams.get("supplier_id"));
  const stockStatus = searchParams.get("stock_status") as StockStatus | null;

  const sortBy = (searchParams.get("sort_by") ?? "id") as
    | "id"
    | "productName"
    | "stockQuantity";
  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;

  try {
    const result = await getInventoryProducts({
      limit,
      page,
      search,
      supplierId: supplierId || null,
      stockStatus: stockStatus || undefined,
      sortBy,
      sort,
    });

    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching inventory:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory", success: false },
      { status: 500 },
    );
  }
}

