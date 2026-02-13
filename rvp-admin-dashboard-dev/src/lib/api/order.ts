import type {
  ApiOrder,
  ApiOrderResponse,
  FetchOrdersParams,
  FetchOrdersResponse,
  Order,
  OrderDelivery,
  OrderType,
} from "../../types/order";
import { resolveImageURL } from "@/lib/utils";

export async function fetchOrders({
  page,
  limit,
  search,
  status,
  type,
  sort_by,
  sort,
}: FetchOrdersParams): Promise<FetchOrdersResponse> {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("limit", String(limit));

  if (search) params.append("search", search);
  if (status && status !== "all") params.append("status", status);
  if (sort_by) params.append("sort_by", sort_by);
  if (sort) params.append("sort", sort);

  const endpoint =
    type === "normal" ? "/api/orders/normal" : "/api/orders/subscription";

  const res = await fetch(`${endpoint}?${params.toString()}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch orders: ${res.status}`);
  }

  const apiResponse: ApiOrderResponse = await res.json();

  // Transform API orders to frontend format
  const transformedOrders = apiResponse.data.orders.map((order) =>
    transformApiOrderToFrontend(order, type),
  );

  return {
    success: apiResponse.success,
    data: {
      orders: transformedOrders,
      pagination: apiResponse.data.pagination,
    },
  };
}

export async function fetchOrderById(id: number, type: OrderType) {
  const endpoint =
    type === "normal"
      ? `/api/orders/normal/${id}`
      : `/api/orders/subscription/${id}`;

  const res = await fetch(endpoint, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch order ${id}: ${res.status}`);
  }

  const json = await res.json();
  return json;
}
export function transformApiOrderToFrontend(
  apiOrder: ApiOrder,
  type: OrderType,
): Order {

  // 1️⃣ Normalize deliveries from backend
  const normalizedDeliveries =
    apiOrder.deliveries
      ?.map((d) => {
        // Extract deliveryDate from ApiOrderDelivery
        const deliveryDate = d.deliveryDate;
        
        if (!deliveryDate) return null;
        
        return {
          status: d.status || "pending",
          updatedAt: d.updatedAt || null,
          date: deliveryDate, // renamed to "date"
        };
      })
      .filter((d): d is OrderDelivery => d !== null && d.date !== null && d.date !== undefined) || [];

  // 2️⃣ Fallback: if old deliveryDates exists but new deliveries missing
  if (normalizedDeliveries.length === 0 && apiOrder.deliveryDates) {
    // Handle both string array and parsed array
    const deliveryDates = Array.isArray(apiOrder.deliveryDates) 
      ? apiOrder.deliveryDates 
      : typeof apiOrder.deliveryDates === 'string'
        ? JSON.parse(apiOrder.deliveryDates)
        : [];
        
    deliveryDates.forEach((date: string) => {
      if (date) {
        normalizedDeliveries.push({
          status: "pending",
          updatedAt: null,
          date,
        });
      }
    });
  }

  return {
    id: apiOrder.id,
    type,

    status: apiOrder.status,
    orderDate: apiOrder.orderDate,

    // ✔ For NORMAL orders – first delivery only
    deliveryDate:
      type === "normal"
        ? normalizedDeliveries[0]?.date || apiOrder.deliveryDate || undefined
        : undefined,

    // ✔ For SUBSCRIPTION – next delivery from new 'deliveries'
    nextDeliveryDate:
      type === "subscription"
        ? normalizedDeliveries[0]?.date || undefined
        : undefined,

    // ✔ Full list of delivery dates (strings only)
    deliveryDates: normalizedDeliveries.map((d) => d.date),

    // ✔ NEW FULL delivery objects with status + updatedAt
    deliveries: normalizedDeliveries,

    customer: {
      name: apiOrder.name || "Unknown",
      mobile: apiOrder.mobile?.trim() || null,
      address: apiOrder.address || undefined,
    },

    items: apiOrder.products.map((prod) => ({
      id: prod.id,
      name: (prod.productTitle && prod.productTitle !== "undefined" && prod.productTitle.trim() !== "") 
        ? prod.productTitle 
        : "Unknown Product",
      qty: prod.productQuantity,
      unitPrice: prod.productPrice,
      img: resolveImageURL(prod.productImg),
      discount: prod.productDiscount ?? prod.producDiscount ?? 0,
      productType: prod.productType || "",
      preferredTiming: prod.preferredTiming,
      selectDays: prod.selectDays,
      startDate: prod.startDate,
      endDate: prod.endDate,
    })),

    total: apiOrder.orderTotal,
    numberOfProducts: apiOrder.numberOfProducts,
    deliveryCount: apiOrder.deliveryCount,
    deliveryCharges: apiOrder.deliveryCharges,
    couponDiscount: apiOrder.couponDiscount,
    couponId: apiOrder.couponId,
    couponAmount: apiOrder.couponAmount,
    paymentMethod: apiOrder.paymentMethod,
    transactionId: apiOrder.transactionId,
    comments: apiOrder.comments,
    reason: apiOrder.commentReject,
  };
}
