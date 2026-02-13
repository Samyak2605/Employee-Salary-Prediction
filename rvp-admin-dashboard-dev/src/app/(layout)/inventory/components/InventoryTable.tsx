"use client";

import Loading from "@/components/loading";
import { InventoryItem, InventorySortOptions } from "@/types/inventory";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import InventoryRow from "./InventoryRow";

export default function InventoryTable({
  items,
  isLoading,
}: {
  items?: InventoryItem[];
  isLoading?: boolean;
}) {
  const itemList = items || [];

  const router = useRouter();
  const searchParams = useSearchParams();

  const sort = (searchParams.get("sort") ?? "desc") as "asc" | "desc";
  const sortBy = (searchParams.get("sort_by") ?? "id") as InventorySortOptions;

  const SortArrow = ({ col }: { col: InventorySortOptions }) => {
    if (sortBy !== col)
      return <ArrowUpDown className="ml-1 h-4 w-4 opacity-40" />;
    return sort === "asc" ? (
      <ChevronUp className="ml-1 h-4 w-4 text-emerald-600" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4 text-emerald-600" />
    );
  };

  const handleSort = (key: InventorySortOptions) => {
    const params = new URLSearchParams(searchParams);
    params.set("sort_by", key);
    params.set("sort", sort === "asc" ? "desc" : "asc");
    router.replace(`/inventory?${params.toString()}`);
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-gray-200  shadow-lg dark:border-gray-700 ">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 ">
          <tr className="border-b border-gray-200 dark:border-gray-700">
            <th
              className="w-[70px] px-4 py-3 text-center font-semibold   whitespace-nowrap hover:cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              onClick={() => handleSort("id")}
            >
              <div className="flex items-center justify-center gap-1">
                ID
                <SortArrow col="id" />
              </div>
            </th>
            <th className="w-[80px] px-4 py-3 text-center font-semibold   whitespace-nowrap">
              Image
            </th>
            <th
              className="w-[180px] px-4 py-3 text-left font-semibold   whitespace-nowrap hover:cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              onClick={() => handleSort("productName")}
            >
              <div className="flex items-center gap-1">
                Product Name
                <SortArrow col="productName" />
              </div>
            </th>
            <th className="min-w-[250px] px-4 py-3 text-left font-semibold   whitespace-nowrap">
              Variants & Stock
            </th>
            <th className="w-[150px] px-4 py-3 text-left font-semibold   whitespace-nowrap">
              Supplier
            </th>
            <th
              className="w-[120px] px-4 py-3 text-center font-semibold   whitespace-nowrap hover:cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              onClick={() => handleSort("stockQuantity")}
            >
              <div className="flex items-center justify-center gap-1">
                Total Stock
                <SortArrow col="stockQuantity" />
              </div>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="py-20 text-center">
                <div className="flex flex-col items-center justify-center gap-3">
                  <Loading />
                </div>
              </td>
            </tr>
          ) : itemList.length > 0 ? (
            itemList.map((item) => <InventoryRow key={item.id} item={item} />)
          ) : (
            <tr>
              <td
                colSpan={6}
                className="py-12 text-center text-gray-500 dark:text-gray-400"
              >
                No inventory items found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
