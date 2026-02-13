import { getInventoryProducts } from "@/data-access/product";
import { SortingOrder } from "@/types/order";

// Variant type for inventory display
export type InventoryVariant = {
  variantId: number;
  variantName: string;
  quantity: string;
  unit: string;
  stock: number;
};

// Inventory item (product with variants)
export type InventoryItem = {
  id: number;
  productName: string;
  productImage: string | null;
  supplier: string;
  variants: InventoryVariant[];
};

// Pagination for inventory list
export type InventoryPagination = {
  totalPages: number;
  currentPage: number;
  totalItems: number;
  hasMore: boolean;
};

// API response type (derived from data access function)
export type InventoryAPIResponse = Awaited<ReturnType<typeof getInventoryProducts>>;

// Fetch params for inventory API
export type InventoryFetchParams = {
  page?: number;
  limit?: number;
  sort?: SortingOrder;
  sortBy?: InventorySortOptions;
  search?: string;
  supplierId?: number;
  stockStatus?: StockStatus;
};

// Sort options for inventory
export type InventorySortOptions = "id" | "productName" | "stockQuantity";

// Stock status filter options
export type StockStatus = "out_of_stock" | "low_stock" | "in_stock";

