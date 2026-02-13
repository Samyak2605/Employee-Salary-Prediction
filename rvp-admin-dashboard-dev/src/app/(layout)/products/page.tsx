"use client";

import Loading from "@/components/loading";
import { fetchProducts } from "@/lib/api/products";
import { SortingOrder } from "@/types/order";
import { ProductSortOptions } from "@/types/product";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

type Status = "0" | "1" | "";
import { ChangeStatusModal } from "./components/change-status-modal";
import Pagination from "./components/Pagination";
import ProductFilters from "./components/ProductFilters";
import ProductTable from "./components/ProductTable";

export default function ProductsPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<Loading />}>
        <ProductsContent />
      </Suspense>
    </div>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const page = Number(searchParams.get("page") ?? "1");
  const limit = Number(searchParams.get("limit") ?? "10");

  const searchTerm = searchParams.get("search") ?? "";
  const statusParam = searchParams.get("status");
  const status = (statusParam && statusParam !== "all" ? statusParam : "") as Status;
  const onSaleParam = searchParams.get("onSale");
  const onSale = onSaleParam && onSaleParam !== "all" ? onSaleParam === "true" : undefined;

  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;
  const sortBy = (searchParams.get("sort_by") ?? "id") as ProductSortOptions;

  const [editProductId, setEditProductId] = useState<number | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [changeStatusModalOpen, setChangeStatusModalOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["products", status, searchTerm, onSale, page, limit, sortBy, sort],
    queryFn: () =>
      fetchProducts({
        page,
        limit,
        sort,
        sortBy,
        search: searchTerm || undefined,
        status: status ? status : undefined,
        onSale,
      }),
  });

  const products = data?.products || [];
  const totalPages = data?.totalPages || 0;

  const handleEditProduct = useCallback(
    (id: number) => {
      setEditProductId(id);
      setEditModalOpen(true);
    },
    [setEditProductId, setEditModalOpen],
  );

  if (isError) return <h1>Failed to fetch products</h1>;

  return (
    <>
      <ProductFilters
        refetch={refetch}
        editModalOpen={editModalOpen}
        editProductId={editProductId!}
        setEditModalOpen={setEditModalOpen}
        selectedCount={selectedProductIds.length}
        onChangeStatusClick={() => setChangeStatusModalOpen(true)}
      />

      <ProductTable
        products={products}
        isLoading={isLoading}
        handleEditProduct={handleEditProduct}
        selectedIds={selectedProductIds}
        onSelectionChange={setSelectedProductIds}
      />

      <Pagination page={page} rowsPerPage={limit} totalPages={totalPages} />

      <ChangeStatusModal
        open={changeStatusModalOpen}
        onOpenChange={setChangeStatusModalOpen}
        selectedProductIds={selectedProductIds}
        onSuccess={() => {
          setSelectedProductIds([]);
          queryClient.invalidateQueries({ queryKey: ["products"] });
        }}
      />
    </>
  );
}
