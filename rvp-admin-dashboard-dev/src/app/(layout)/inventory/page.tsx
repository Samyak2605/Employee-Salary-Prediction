"use client";

import Loading from "@/components/loading";
import { fetchInventory } from "@/lib/api/inventory";
import { InventorySortOptions, StockStatus } from "@/types/inventory";
import { SortingOrder } from "@/types/order";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AddStockModal } from "./components/AddStockModal";
import InventoryFilters from "./components/InventoryFilters";
import InventoryTable from "./components/InventoryTable";
import Pagination from "./components/Pagination";

export default function InventoryPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<Loading />}>
        <InventoryContent />
      </Suspense>
    </div>
  );
}

function InventoryContent() {
  const searchParams = useSearchParams();
  const [addStockModalOpen, setAddStockModalOpen] = useState(false);

  const page = Number(searchParams.get("page") ?? "1");
  const limit = Number(searchParams.get("limit") ?? "20");
  const searchTerm = searchParams.get("search") ?? "";
  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;
  const sortBy = (searchParams.get("sort_by") ?? "id") as InventorySortOptions;
  const stockStatus = (searchParams.get("stock_status") ?? "") as StockStatus | "";

  const { data, isLoading } = useQuery({
    queryKey: ["inventory", page, limit, searchTerm, sort, sortBy, stockStatus],
    queryFn: () =>
      fetchInventory({
        page,
        limit,
        sort,
        sortBy,
        search: searchTerm || undefined,
        stockStatus: stockStatus || undefined,
      }),
  });

  const items = data?.items || [];
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <>
      {/* Filters */}
      <InventoryFilters onAddStockClick={() => setAddStockModalOpen(true)} />

      {/* Table */}
      <InventoryTable items={items} isLoading={isLoading} />

      {/* Pagination */}
      <Pagination page={page} rowsPerPage={limit} totalPages={totalPages} />

      {/* Add Stock Modal */}
      <AddStockModal
        open={addStockModalOpen}
        onOpenChange={setAddStockModalOpen}
      />
    </>
  );
}
