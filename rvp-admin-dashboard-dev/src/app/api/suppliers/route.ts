import { getAllSuppliers } from "@/data-access/suppliers";
import { SortingOrder } from "@/types/order";
import { SupplierSortOptions, GetAllSuppliersParams } from "@/types/suppliers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit") ?? 20);
  const page = Number(searchParams.get("page") ?? 1);

  // Support both sort_by/sort and sortKey/sortDir for backward compatibility
  const sortBy = ((searchParams.get("sort_by") || searchParams.get("sortKey")) ?? "id") as SupplierSortOptions;
  const sort = ((searchParams.get("sort") || searchParams.get("sortDir")) ?? "desc") as SortingOrder;

  const statusParam = searchParams.get("status");
  // Convert "active"/"inactive" to 1/0 to match status type
  const status: 0 | 1 | null = statusParam === "active" ? 1 : statusParam === "inactive" ? 0 : null;
  const search = searchParams.get("search");

  const params: GetAllSuppliersParams = { limit, page, sortBy, sort };

  if (search) params.search = search;
  if (status !== null) params.status = status;

  try {
    const result = await getAllSuppliers(params);
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    return NextResponse.json(
      { error: "Failed to fetch suppliers", success: false },
      { status: 500 },
    );
  }
}
