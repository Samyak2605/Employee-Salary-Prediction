"use client";

import { fetchWalletTransactions } from "@/lib/api/wallet";
import type { WalletTransaction } from "@/types/wallet";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import Pagination from "./Pagination";
import WalletTable from "./WalletTable";
import WalletFilters from "./WalletFilters";
import WalletDetailModal from "./WalletDetailModal";

type SortableKeys = "id" | "name" | "message" | "status" | "amount" | "created";

export default function WalletPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL pagination
  const initialPage = Number(searchParams.get("page")) || 1;
  const initialLimit = Number(searchParams.get("limit")) || 20;

  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialLimit);

  // Filters from URL
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as "all" | "credit" | "debit") || "all",
    dateRange: (searchParams.get("dateRange") as
      | "all"
      | "today"
      | "last7days"
      | "thismonth") || "all",
    minAmount: searchParams.get("minAmount") || "",
    maxAmount: searchParams.get("maxAmount") || "",
  });

  // Sorting keys
  const [sortConfig, setSortConfig] = useState<{
    key: SortableKeys;
    direction: "asc" | "desc";
  } | null>({
    key: (searchParams.get("sort_by") as SortableKeys) || "id",
    direction: (searchParams.get("sort") as "asc" | "desc") || "desc",
  });

  // Modal state
  const [selectedUser, setSelectedUser] = useState<{
    uid: number;
    name: string;
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync filters from URL params when they change
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlStatus = (searchParams.get("status") as "all" | "credit" | "debit") || "all";
    const urlDateRange = (searchParams.get("dateRange") as
      | "all"
      | "today"
      | "last7days"
      | "thismonth") || "all";
    const urlMinAmount = searchParams.get("minAmount") || "";
    const urlMaxAmount = searchParams.get("maxAmount") || "";

    // Only update if URL params differ from current state
    if (
      urlSearch !== filters.search ||
      urlStatus !== filters.status ||
      urlDateRange !== filters.dateRange ||
      urlMinAmount !== filters.minAmount ||
      urlMaxAmount !== filters.maxAmount
    ) {
      setFilters({
        search: urlSearch,
        status: urlStatus,
        dateRange: urlDateRange,
        minAmount: urlMinAmount,
        maxAmount: urlMaxAmount,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Sync pagination from URL params when they change
  useEffect(() => {
    const urlPage = Number(searchParams.get("page")) || 1;
    const urlLimit = Number(searchParams.get("limit")) || 20;

    if (urlPage !== page) {
      setPage(urlPage);
    }
    if (urlLimit !== rowsPerPage) {
      setRowsPerPage(urlLimit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Sync sorting from URL params when they change
  useEffect(() => {
    const urlSortBy = (searchParams.get("sort_by") as SortableKeys) || "id";
    const urlSort = (searchParams.get("sort") as "asc" | "desc") || "desc";

    if (
      urlSortBy !== sortConfig?.key ||
      urlSort !== sortConfig?.direction
    ) {
      setSortConfig({
        key: urlSortBy,
        direction: urlSort,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Update URL when filters/pagination/sorting change
  useEffect(() => {
    const params = new URLSearchParams();

    params.set("page", page.toString());
    params.set("limit", rowsPerPage.toString());

    if (sortConfig?.key) {
      params.set("sort_by", sortConfig.key);
      params.set("sort", sortConfig.direction);
    }

    if (filters.search) {
      params.set("search", filters.search);
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    if (filters.dateRange && filters.dateRange !== "all") {
      params.set("dateRange", filters.dateRange);
    }

    if (filters.minAmount) {
      params.set("minAmount", filters.minAmount);
    }

    if (filters.maxAmount) {
      params.set("maxAmount", filters.maxAmount);
    }

    const newUrl = `?${params.toString()}`;
    const currentUrl = window.location.search;

    // Only update URL if it's different to prevent infinite loops
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false });
    }
  }, [page, rowsPerPage, sortConfig, filters, router]);

  // Fetch data from API
  const { data, isLoading, isError, error } = useQuery({
    queryKey: [
      "wallet-transactions",
      page,
      rowsPerPage,
      filters.search,
      filters.status,
      filters.dateRange,
      filters.minAmount,
      filters.maxAmount,
      sortConfig?.key,
      sortConfig?.direction,
    ],
    queryFn: () =>
      fetchWalletTransactions(
        page,
        rowsPerPage,
        filters.search || undefined,
        filters.status !== "all" ? filters.status : undefined,
        filters.dateRange !== "all" ? filters.dateRange : undefined,
        filters.minAmount || undefined,
        filters.maxAmount || undefined,
        sortConfig?.key,
        sortConfig?.direction,
      ),
    placeholderData: keepPreviousData,
  });

  // Show toast error when fetch fails
  useEffect(() => {
    if (isError && error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch wallet transactions";
      toast.error(errorMessage);
    }
  }, [isError, error]);

  const transactions = data?.data?.transactions || [];
  const totalPages = data?.data?.pagination?.totalPages || 1;

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      search: "",
      status: "all",
      dateRange: "all",
      minAmount: "",
      maxAmount: "",
    });
    setPage(1);
  };

  // Handle view transaction - open modal
  const handleViewTransaction = (transaction: WalletTransaction) => {
    setSelectedUser({
      uid: transaction.uid,
      name: transaction.name,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Filters Component */}
      <WalletFilters
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setPage(1); 
        }}
        onClearFilters={handleClearFilters}
      />

      {/* Table */}
      <WalletTable
        transactions={transactions}
        isLoading={isLoading}
        sortConfig={sortConfig}
        onSortChange={setSortConfig}
        onView={handleViewTransaction}
      />

      {/* Pagination */}
      {!isLoading && transactions.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          onPageChange={setPage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      )}

      {/* Wallet Detail Modal */}
      {selectedUser && (
        <WalletDetailModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          userId={selectedUser.uid}
          userName={selectedUser.name}
        />
      )}
    </div>
  );
}

