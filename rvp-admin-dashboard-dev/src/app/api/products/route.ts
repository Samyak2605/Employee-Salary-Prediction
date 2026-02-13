import { getProducts } from "@/data-access/product";
import { SortingOrder } from "@/types/order";
import { ProductSortOptions } from "@/types/product";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit")) || 20;
  const page = Number(searchParams.get("page")) || 1;

  const subCategory = searchParams.get("sub_category") as string;
  const childCategory = searchParams.get("child_category") as string;

  const search = searchParams.get("search");
  const status = searchParams.get("status");
  const outOfStock = status === "out_of_stock";
  const supplierId = Number(searchParams.get("supplier_id"));
  const onSaleParam = searchParams.get("onSale");
  const onSale = onSaleParam === "true" ? true : onSaleParam === "false" ? false : null;

  const minPrice = Number(searchParams.get("min_price"));
  const maxPrice = Number(searchParams.get("max_price"));

  const sortBy = (searchParams.get("sort_by") ?? "id") as ProductSortOptions;
  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;

  try {
    const products = await getProducts({
      limit,
      page,
      search,
      status: outOfStock ? null : (status ? (Number(status) as 0 | 1) : null),
      outOfStock: outOfStock ? true : undefined,
      onSale,
      minPrice,
      maxPrice,
      supplierId,
      subCategory,
      childCategory,
      sortBy,
      sort,
    });

    return NextResponse.json({ data: products, success: true });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products", success: false },
      { status: 500 },
    );
  }
}
