"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { OrderTable } from "./order-table";
import Pagination from "./Pagination";
import Filters from "./Filters";
import type {
  OrderStatus,
  OrderType,
  SortKey,
  SortDir,
  FetchOrdersResponse,
} from "../../../../types/order";
import Loading from "@/components/loading";
import { fetchOrders } from "@/lib/api/order";

type ToolbarState = {
  type: OrderType;
  status: OrderStatus | "all";
  search: string;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: string;
};

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { replace } = router;

  // Initialize state from URL
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
const initialPageSize = parseInt(searchParams.get("limit") || "10", 10);


  const [toolbar, setToolbar] = useState<ToolbarState>({
    type: (searchParams.get("type") as OrderType) || "normal",
    status: (searchParams.get("status") as OrderStatus | "all") || "all",
    search: searchParams.get("search") || "",
    page: initialPage,
    pageSize: initialPageSize,
    sortBy: searchParams.get("sortBy") || "id",
    sortDir: searchParams.get("sortDir") || "desc",
  });

  const isFirstLoad = useMemo(() => {
    return { current: true };
  }, []);

  // Sync URL params with state on mount
  useEffect(() => {
    const newType = (searchParams.get("type") as OrderType) || "normal";
    const newStatus =
      (searchParams.get("status") as OrderStatus | "all") || "all";
    const newSearch = searchParams.get("search") || "";
    const newPage = parseInt(searchParams.get("page") || "1", 10);
  const newPageSize = parseInt(searchParams.get("limit") || "10", 10);


    setToolbar({
      type: newType,
      status: newStatus,
      search: newSearch,
      page: newPage,
      pageSize: newPageSize,
      sortBy: searchParams.get("sortBy") || "id",
      sortDir: searchParams.get("sortDir") || "desc",
    });
  }, [searchParams]);

  // Fetch orders using React Query
  const {
    data: ordersData,
    isLoading,
    refetch,
    isError,
  } = useQuery<FetchOrdersResponse>({
    queryKey: [
      "orders",
      toolbar.type,
      toolbar.page,
      toolbar.pageSize,
      toolbar.search,
      toolbar.status,
      toolbar.sortBy,
      toolbar.sortDir,
    ],
    queryFn: () =>
      fetchOrders({
        page: toolbar.page,
        limit: toolbar.pageSize,
        search: toolbar.search || undefined,
        status: toolbar.status !== "all" ? toolbar.status : undefined,
        type: toolbar.type,
        sort_by: toolbar.sortBy,
        sort: toolbar.sortDir,
      }),
    staleTime: 30000,
  });

  // Update URL when filters/pagination change
  useEffect(() => {
    const params = new URLSearchParams();

    if (toolbar.page > 1) params.set("page", String(toolbar.page));
    if (toolbar.pageSize !== 10) params.set("limit", String(toolbar.pageSize));
    if (toolbar.status !== "all") params.set("status", toolbar.status);
    if (toolbar.search) params.set("search", toolbar.search);
    if (toolbar.type !== "normal") params.set("type", toolbar.type);
   params.set("sortBy", toolbar.sortBy);
    if (toolbar.sortDir !== "desc") params.set("sortDir", toolbar.sortDir);

    const query = params.toString();
    const newUrl = query ? `?${query}` : "";
    const currentUrl = window.location.search;

    if (newUrl !== currentUrl) {
      replace(`/orders${newUrl}`, { scroll: false });
    }
  }, [
    toolbar.page,
    toolbar.pageSize,
    toolbar.status,
    toolbar.search,
    toolbar.type,
    toolbar.sortBy,
    toolbar.sortDir,
    replace,
  ]);

  // Reset page when filters change
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }

    setToolbar((prev) => ({ ...prev, page: 1 }));
  }, [toolbar.status, toolbar.search, toolbar.type]);

  // Extract data from API response
  const backendOrders = useMemo(() => {
    return ordersData?.data?.orders || [];
  }, [ordersData?.data?.orders]);

  const backendPagination = useMemo(() => {
    return (
      ordersData?.data?.pagination || {
        totalPages: 1,
        currentPage: 1,
        totalItems: 0,
        hasMore: false,
      }
    );
  }, [ordersData?.data?.pagination]);

  const displayOrders = backendOrders;
  const totalPages = backendPagination.totalPages;

  // Handlers
  const handleStatusChange = (newStatus: OrderStatus | "all") => {
    setToolbar((prev) => ({ ...prev, status: newStatus, page: 1 }));
  };

  const handleTypeChange = (newType: OrderType) => {
    setToolbar((prev) => ({ ...prev, type: newType, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setToolbar((prev) => ({ ...prev, page: newPage }));
  };

  const handleRowsPerPageChange = (val: number) => {
    setToolbar((prev) => ({ ...prev, pageSize: val, page: 1 }));
  };

  const handleSortChange = (key: SortKey, dir: SortDir) => {
    setToolbar((prev) => ({ ...prev, sortBy: key, sortDir: dir }));
  };

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-lg font-semibold">Error loading orders</p>
          <p className="text-sm">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <main className="space-y-6">
      {/* Filters section */}
      <Filters
        status={toolbar.status}
        onStatusChange={handleStatusChange}
        type={toolbar.type}
        setType={handleTypeChange}
      />

      {/* Order Table */}
      <OrderTable
        type={toolbar.type}
        orders={displayOrders}
        isLoading={isLoading}
        page={toolbar.page}
        totalPages={totalPages}
        status={toolbar.status}
        search={toolbar.search}
        onPageChange={handlePageChange}
        onStatusChange={handleStatusChange}
        sortBy={toolbar.sortBy as SortKey}
        sortDir={toolbar.sortDir as SortDir}
        onSortChange={handleSortChange}
        refetch={refetch}
      />

      {/* Pagination */}
      <Pagination
        page={toolbar.page}
        totalPages={totalPages}
        onPrev={() => handlePageChange(toolbar.page - 1)}
        onNext={() => handlePageChange(toolbar.page + 1)}
        onPageChange={handlePageChange}
        rowsPerPage={toolbar.pageSize}
        onRowsPerPageChange={handleRowsPerPageChange}
      />
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <OrdersPageContent />
    </Suspense>
  );
}
