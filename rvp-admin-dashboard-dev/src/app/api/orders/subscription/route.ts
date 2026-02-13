import { getSubscriptionOrders } from "@/data-access/orders";
import { OrderSortOptions, OrderStatus, SortingOrder } from "@/types/order";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") ?? 20);
    const page = Number(searchParams.get("page") ?? 1);

    const search = searchParams.get("search");
    const status = searchParams.get("status") as OrderStatus;

    const sortBy = (searchParams.get("sort_by") ?? "orderDate") as Exclude<
      OrderSortOptions,
      "deliveryDate"
    >;
    const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;

    const orderParams = { limit, page, search, status, sortBy, sort };
    const orders = await getSubscriptionOrders(orderParams);

    return NextResponse.json({ data: orders, success: true });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders", success: false },
      { status: 500 },
    );
  }
}
