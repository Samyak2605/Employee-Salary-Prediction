"use client";

import Loading from "@/components/loading";
import { Checkbox } from "@/components/ui/checkbox";
import { SortingOrder } from "@/types/order";
import { ProductSortOptions } from "@/types/product";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductRow from "./ProductRow";

export default function ProductTable({
  products,
  isLoading,
  handleEditProduct,
  selectedIds = [],
  onSelectionChange,
}: {
  products?: {
    id: number;
    img: string;
    title: string;
    subCategory: string;
    supplier: string;
    status: number;
    isOutOfStock?: boolean;
    hasActiveSale?: number;
    saleType?: string | null;
    saleVariantsCount?: number;
  }[];
  isLoading?: boolean;
  handleEditProduct: (id: number) => void;
  selectedIds?: number[];
  onSelectionChange?: (ids: number[]) => void;
}) {
  const productList = products || [];
  const showCheckboxes = !!onSelectionChange;

  const allSelected = productList.length > 0 && productList.every((p) => selectedIds.includes(p.id));
  const someSelected = productList.some((p) => selectedIds.includes(p.id)) && !allSelected;

  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      // Add all current page products to selection
      const newIds = [...new Set([...selectedIds, ...productList.map((p) => p.id)])];
      onSelectionChange(newIds);
    } else {
      // Remove all current page products from selection
      const currentPageIds = productList.map((p) => p.id);
      onSelectionChange(selectedIds.filter((id) => !currentPageIds.includes(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      onSelectionChange([...selectedIds, id]);
    } else {
      onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
    }
  };

  const router = useRouter();
  const searchParams = useSearchParams();

  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;
  const sortBy = (searchParams.get("sort_by") ?? "id") as ProductSortOptions;

  const SortArrow = ({ col }: { col: ProductSortOptions }) => {
    if (sortBy !== col)
      return <ArrowUpDown className="ml-1 h-4 w-4 opacity-40" />;
    return sort === "asc" ? (
      <ChevronUp className="ml-1 h-4 w-4 text-emerald-600" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4 text-emerald-600" />
    );
  };

  const handleSort = (key: ProductSortOptions) => {
    const params = new URLSearchParams(searchParams);

    params.set("sort_by", key);
    params.set("sort", sort === "asc" ? "desc" : "asc");

    router.replace(`/products?${params.toString()}`);
  };

  return (
    <div
      className="w-full overflow-x-auto rounded-lg border border-gray-200
        shadow-lg dark:border-gray-700"
    >
      <table className="w-full border-collapse text-sm md:text-base">
        <thead className="sticky top-0 z-10 bg-white dark:bg-gray-900">
          <tr className="border-b  border-gray-200 dark:border-gray-700">
            {showCheckboxes && (
              <th className="w-12 px-3 py-3">
                <Checkbox
                  checked={allSelected}
                  ref={(el) => {
                    if (el) {
                      (el as HTMLButtonElement & { indeterminate: boolean }).indeterminate = someSelected;
                    }
                  }}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                />
              </th>
            )}
            <th
              className="flex items-left gap-1 pl-3 py-3 
                font-semibold whitespace-nowrap hover:cursor-pointer"
              onClick={() => handleSort("id")}
            >
              ID
              <SortArrow col={"id"} />
            </th>
            <th className="px-3 py-3 text-left font-semibold whitespace-nowrap">
              Image
            </th>
            <th
              className="flex items-center gap-1 px-3 py-3 text-center
                font-semibold whitespace-nowrap hover:cursor-pointer"
              onClick={() => handleSort("title")}
            >
              Title
              <SortArrow col={"title"} />
            </th>
            <th className="px-3 py-3 text-left font-semibold whitespace-nowrap">
              Sub Category
            </th>
            <th
              className="flex items-center gap-1 px-3 py-3 text-left
                font-semibold whitespace-nowrap hover:cursor-pointer"
              onClick={() => handleSort("supplier")}
            >
              Supplier
              <SortArrow col={"supplier"} />
            </th>
            <th className="px-3 py-3 text-left font-semibold whitespace-nowrap">
              Status
            </th>
            <th className="px-3 py-3 text-center font-semibold whitespace-nowrap">
              Sale
            </th>
            <th className="px-3 py-3  font-semibold whitespace-nowrap">
              Edit
            </th>
          </tr>
        </thead>

        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={showCheckboxes ? 9 : 8} className="py-20 text-center">
                <div className="flex flex-col items-center justify-center gap-3">
                  <Loading />
                </div>
              </td>
            </tr>
          ) : productList.length > 0 ? (
            productList.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                handleEditProduct={handleEditProduct}
                isSelected={showCheckboxes ? selectedIds.includes(product.id) : undefined}
                onSelect={showCheckboxes ? (checked) => handleSelectOne(product.id, checked) : undefined}
              />
            ))
          ) : (
            <tr>
              <td
                colSpan={showCheckboxes ? 9 : 8}
                className="py-8 text-center text-gray-500 dark:text-gray-400"
              >
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
