import type { Customer } from "@/types/customer";

// Extended API response type to match actual backend structure
export type FetchCustomersResponse = {
  success: boolean;
  data: {
    customers: Customer[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  total: number;
  pageSize: number;
  totals: { total: number; active: number; newThisMonth: number };
};

// Fetch list of customers (with dynamic filters)
export async function fetchCustomers({
  page,
  limit,
  search,
  status,
  sort_by,
  sort,
  from,
  to,
}: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  sort_by?: string;
  sort?: string;
  from?: string;
  to?: string;
}) {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("limit", String(limit));

  if (search) params.append("search", search);
  if (status && status !== "all") params.append("status", status);
  if (sort_by) params.append("sort_by", sort_by);
  if (sort) params.append("sort", sort);
  if (from) params.append("onboard_from", from);
  if (to) params.append("onboard_to", to);

  const res = await fetch(`/api/customers?${params.toString()}`);
  return res.json();
}

// Fetch single customer details
export async function fetchCustomerById(id: number) {
  const res = await fetch(`/api/customers/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch customer ${id}: ${res.status}`);
  }

  const json = await res.json();
  return json;
}

// Fetch order count for a specific customer
export async function fetchCustomerOrderCount(
  customerId: number,
): Promise<number> {
  try {
    const res = await fetch(`/api/customers/${customerId}`, {
      cache: "no-store",
    });
    if (!res.ok) return 0;
    const json = await res.json();
    return json?.data?.orderSummary?.totalOrders ?? 0;
  } catch {
    return 0;
  }
}
