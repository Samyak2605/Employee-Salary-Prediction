import {
  AllProductsAPIRespone,
  ProductsFetchParams,
  SingleProduct,
} from "@/types/product";
import { toast } from "sonner";

export async function fetchProducts({
  page = 1,
  limit = 10,
  sort = "desc",
  sortBy = "id",
  status,
  search,
  onSale,
}: ProductsFetchParams) {
  try {
    const params = new URLSearchParams();

    params.set("page", page.toString());
    params.set("limit", limit.toString());

    params.set("sort", sort);
    params.set("sort_by", sortBy);

    if (search) params.set("search", search);
    if (status !== undefined) params.set("status", status.toString());
    if (onSale !== undefined) params.set("onSale", onSale.toString());

    const response = await fetch(`/api/products?${params.toString()}`, {
      cache: "no-store",
    });
    const result =
      (await response.json()) as APIResponse<AllProductsAPIRespone>;

    if (result.success) {
      const products = result.data.products ?? [];
      const pagination = result.data.pagination ?? {};

      const allProducts = products.map((p) => ({
        id: p.id,
        img: p.img,
        title: p.title,
        subCategory: p.subCategory ?? "Not Provided",
        supplier: p.supplier ?? "Unknown Supplier",
        status: p.status,
        isOutOfStock: (p as any).isOutOfStock === 1 || (p as any).isOutOfStock === "1" || (p as any).isOutOfStock === true,
        hasActiveSale: (p as any).hasActiveSale === 1 || (p as any).hasActiveSale === "1" || (p as any).hasActiveSale === true ? 1 : 0,
        saleType: (p as any).saleType ?? null,
        saleVariantsCount: Number((p as any).saleVariantsCount) || 0,
      }));

      return {
        products: allProducts,
        totalPages: pagination.totalPages,
      };
    }
  } catch (error) {
    console.error("Error fetching products:", error);
    toast.error("Failed to fetch products");
    return { products: [], totalPages: 0 };
  }
}

export async function fetchSingleProduct(productId: number) {
  const response = await fetch(`/api/products/${productId}`);
  const result = (await response.json()) as APIResponse<SingleProduct>;

  if (!result.success) {
    throw new Error(result.message);
  }

  return result.data;
}