import {
  InventoryAPIResponse,
  InventoryFetchParams,
} from "@/types/inventory";
import { toast } from "sonner";

export async function fetchInventory({
  page = 1,
  limit = 20,
  sort = "desc",
  sortBy = "id",
  search,
  supplierId,
  stockStatus,
}: InventoryFetchParams = {}) {
  try {
    const params = new URLSearchParams();

    params.set("page", page.toString());
    params.set("limit", limit.toString());
    params.set("sort", sort);
    params.set("sort_by", sortBy);

    if (search) params.set("search", search);
    if (supplierId) params.set("supplier_id", supplierId.toString());
    if (stockStatus) params.set("stock_status", stockStatus);

    const response = await fetch(`/api/inventory?${params.toString()}`, {
      cache: "no-store",
    });

    const result = (await response.json()) as APIResponse<InventoryAPIResponse>;

    if (result.success) {
      return {
        items: result.data.items ?? [],
        pagination: result.data.pagination,
      };
    }

    return { items: [], pagination: null };
  } catch (error) {
    console.error("Error fetching inventory:", error);
    toast.error("Failed to fetch inventory");
    return { items: [], pagination: null };
  }
}
