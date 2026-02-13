"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CustomersTable } from "./data-table";
import { CustomersToolbar, type ToolbarState } from "./toolbar";
import Pagination from "./Pagination";
import { CustomerDrawer } from "./customer-drawer";
import {
  fetchCustomers,
  type FetchCustomersResponse,
} from "../../../../lib/api/customer";
import type { Customer, SortKey, SortDir } from "@/types/customer";
import Loading from "@/components/loading";

function CustomersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { replace } = router;

  // Read page from URL
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const initialPageSize = parseInt(searchParams.get("pageSize") || "20", 10);

  // Toolbar state (filters + sorting + pagination)
  const normalizeDate = (d: string | null): string => {
    if (!d) return "";
    return d.split("T")[0]; // YYYY-MM-DD
  };

  const [toolbar, setToolbar] = useState<ToolbarState>({
    q: searchParams.get("q") || "",
    status: (searchParams.get("status") as any) || "all",
    sortBy: searchParams.get("sortBy") || "onboardingDate",
    sortDir: searchParams.get("sortDir") || "desc",
    page: initialPage,
    pageSize: initialPageSize,
    from: normalizeDate(searchParams.get("from")),
    to: normalizeDate(searchParams.get("to")),
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null,
  );

  // Sync toolbar from URL params when they change
  useEffect(() => {
    const urlQ = searchParams.get("q") || "";
    const urlStatus = (searchParams.get("status") as any) || "all";
    const urlSortBy = searchParams.get("sortBy") || "onboardingDate";
    const urlSortDir = searchParams.get("sortDir") || "desc";
    const urlPage = parseInt(searchParams.get("page") || "1", 10);
    const urlPageSize = parseInt(searchParams.get("pageSize") || "20", 10);
    const urlFrom = normalizeDate(searchParams.get("from"));
    const urlTo = normalizeDate(searchParams.get("to"));

    // Only update if URL params differ from current state
    if (
      urlQ !== toolbar.q ||
      urlStatus !== toolbar.status ||
      urlSortBy !== toolbar.sortBy ||
      urlSortDir !== toolbar.sortDir ||
      urlPage !== toolbar.page ||
      urlPageSize !== toolbar.pageSize ||
      urlFrom !== toolbar.from ||
      urlTo !== toolbar.to
    ) {
      setToolbar({
        q: urlQ,
        status: urlStatus,
        sortBy: urlSortBy,
        sortDir: urlSortDir,
        page: urlPage,
        pageSize: urlPageSize,
        from: urlFrom,
        to: urlTo,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // SERVER-SIDE FETCH
  const {
    data: customersData,
    isLoading,
    isError,
  } = useQuery<FetchCustomersResponse>({
    queryKey: [
      "customers",
      toolbar.page,
      toolbar.pageSize,
      toolbar.q,
      toolbar.status,
      toolbar.sortBy,
      toolbar.sortDir,
      toolbar.from,
      toolbar.to,
    ],

    queryFn: () =>
      fetchCustomers({
        page: toolbar.page,
        limit: toolbar.pageSize,
        search: toolbar.q || undefined,
        status: toolbar.status !== "all" ? toolbar.status : undefined,
        sort_by: toolbar.sortBy,
        sort: toolbar.sortDir,
        from: toolbar.from || undefined,
        to: toolbar.to || undefined,
      }),

    staleTime: 30000,
  });

  useEffect(() => {
    const params = new URLSearchParams();

    if (toolbar.q) params.set("q", toolbar.q);
    if (toolbar.status !== "all") params.set("status", toolbar.status);
    if (toolbar.from) params.set("from", toolbar.from);
    if (toolbar.to) params.set("to", toolbar.to);

    params.set("page", String(toolbar.page));
    params.set("pageSize", String(toolbar.pageSize));
    params.set("sortBy", toolbar.sortBy);
    params.set("sortDir", toolbar.sortDir);

    replace(`?${params.toString()}`, { scroll: false });
  }, [
    toolbar.q,
    toolbar.status,
    toolbar.from,
    toolbar.to,
    toolbar.page,
    toolbar.pageSize,
    toolbar.sortBy,
    toolbar.sortDir,
    replace,
  ]);

  // Backend data
  const backendCustomers = useMemo(() => {
    return customersData?.data?.customers || [];
  }, [customersData?.data?.customers]);

  const backendPagination = useMemo(() => {
    return (
      customersData?.data?.pagination || {
        totalPages: 1,
        currentPage: 1,
        totalItems: 0,
        hasMore: false,
      }
    );
  }, [customersData?.data?.pagination]);

  const displayCustomers = backendCustomers;
  const totalItems = backendPagination.totalItems;
  const totalPages = backendPagination.totalPages;

  const totals = useMemo(() => {
    const now = new Date();

    const active = backendCustomers.filter(
      (c: Customer) => c.status === 1,
    ).length;

    const newThisMonth = backendCustomers.filter((c: Customer) => {
      const onboard = new Date(c.onboardingDate);
      return (
        onboard.getMonth() === now.getMonth() &&
        onboard.getFullYear() === now.getFullYear()
      );
    }).length;

    return {
      total: backendPagination.totalItems,
      active,
      newThisMonth,
    };
  }, [backendCustomers, backendPagination]);

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;

    setToolbar((prev) => ({ ...prev, page: newPage }));

    const params = new URLSearchParams({
      page: String(newPage),
      pageSize: String(toolbar.pageSize),
    });

    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const handleRowsPerPageChange = (val: number) => {
    setToolbar((prev) => ({ ...prev, pageSize: val, page: 1 }));

    const params = new URLSearchParams({
      page: "1",
      pageSize: String(val),
    });

    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const handleView = (customer: Customer) => {
    setSelectedCustomerId(customer.id);
    setDrawerOpen(true);
  };

  // Reset filters
  const handleReset = () => {
    setToolbar({
      q: "",
      status: "all",
      sortBy: "onboardingDate",
      sortDir: "desc",
      page: 1,
      pageSize: 20,
      from: "",
      to: "",
    });

    router.replace("/customers", { scroll: false });
  };

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-lg font-semibold">Error loading customers</p>
          <p className="text-sm">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <CustomersToolbar
        value={toolbar}
        onChange={setToolbar}
        totals={totals}
        onReset={handleReset}
      />

      <CustomersTable
        data={displayCustomers}
        total={totalItems}
        page={toolbar.page}
        pageSize={toolbar.pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handleRowsPerPageChange}
        isLoading={isLoading}
        sortBy={toolbar.sortBy as SortKey}
        sortDir={toolbar.sortDir as SortDir}
        onSortChange={(key, dir) =>
          setToolbar((prev) => ({ ...prev, sortBy: key, sortDir: dir }))
        }
        onView={handleView}
      />

      <Pagination
        page={toolbar.page}
        totalPages={totalPages}
        onPrev={() => handlePageChange(toolbar.page - 1)}
        onNext={() => handlePageChange(toolbar.page + 1)}
        onPageChange={handlePageChange}
        rowsPerPage={toolbar.pageSize}
        onRowsPerPageChange={handleRowsPerPageChange}
      />

      <CustomerDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        customerId={selectedCustomerId}
      />
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CustomersPageContent />
    </Suspense>
  );
}
