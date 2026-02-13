"use client";

import { fetchSuppliers } from "@/lib/api/suppliers";
import type { Supplier } from "@/types/suppliers";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import EditSupplierModal from "./EditSupplierForm";
import DeleteSupplierModal from "./delete-supplier-modal";
import Pagination from "./Pagination";
import SupplierTable from "./SupplierTable";
import SupplierFilters from "./SupplierFilters";

export default function SuppliersPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL pagination
  const initialPage = Number(searchParams.get("page")) || 1;
  const initialLimit = Number(searchParams.get("limit")) || 20;

  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialLimit);

  // Filters - initialize from URL
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as "all" | "active" | "inactive") || "all",
  });

  // Sorting keys
  type SortableKeys = "id" | "name" | "createdAt" | "status";

  const [sortConfig, setSortConfig] = useState<{
    key: SortableKeys;
    direction: "asc" | "desc";
  } | null>(() => {
    const sortKey = searchParams.get("sortKey") as SortableKeys | null;
    const sortDir = searchParams.get("sortDir") as "asc" | "desc" | null;
    return sortKey && sortDir ? { key: sortKey, direction: sortDir } : null;
  });

  // Modals
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );

  // Sync filters from URL params when they change
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlStatus = (searchParams.get("status") as "all" | "active" | "inactive") || "all";

    if (urlSearch !== filters.search || urlStatus !== filters.status) {
      setFilters({
        search: urlSearch,
        status: urlStatus,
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
    const urlSortKey = searchParams.get("sortKey") as SortableKeys | null;
    const urlSortDir = searchParams.get("sortDir") as "asc" | "desc" | null;
    const newSortConfig = urlSortKey && urlSortDir ? { key: urlSortKey, direction: urlSortDir } : null;

    if (
      newSortConfig?.key !== sortConfig?.key ||
      newSortConfig?.direction !== sortConfig?.direction
    ) {
      setSortConfig(newSortConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Update URL when filters/pagination/sorting change
  useEffect(() => {
    const params = new URLSearchParams(searchParams);

    params.set("page", page.toString());
    params.set("limit", rowsPerPage.toString());

    if (sortConfig?.key) {
      params.set("sortKey", sortConfig.key);
      params.set("sortDir", sortConfig.direction);
    } else {
      params.delete("sortKey");
      params.delete("sortDir");
    }

    if (filters.search) {
      params.set("search", filters.search);
    } else {
      params.delete("search");
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    } else {
      params.delete("status");
    }

    const newUrl = `?${params.toString()}`;
    const currentUrl = window.location.search;

    // Only update URL if it's different to prevent infinite loops
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false });
    }
  }, [page, rowsPerPage, sortConfig, filters, router, searchParams]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      "suppliers",
      page,
      rowsPerPage,
      filters.search,
      filters.status,
      sortConfig?.key,
      sortConfig?.direction,
    ],
    queryFn: () =>
      fetchSuppliers(
        page,
        rowsPerPage,
        filters.search || undefined,
        filters.status !== "all" ? filters.status : undefined,
        sortConfig?.key && sortConfig.key !== "status" 
          ? (sortConfig.key as "id" | "name" | "createdAt")
          : undefined,
        sortConfig?.direction,
      ),
    placeholderData: keepPreviousData,
  });

  const suppliers = data?.data?.suppliers || [];
  const totalPages = data?.data?.pagination?.totalPages || 1;

  // ADD
  const handleSupplierAdded = () => refetch();

  // EDIT → takes ID
  const handleEditSupplier = (supplierId: number) => {
    const supplier = suppliers.find((s) => s.id === supplierId);
    setSelectedSupplier(supplier || null);
    setOpenEdit(true);
  };

  // DELETE → takes whole supplier
  const handleDeleteSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setOpenDelete(true);
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters({ search: "", status: "all" });
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Filters Component */}
      <SupplierFilters
        filters={filters}
        onFilterChange={setFilters}
        onClearFilters={handleClearFilters}
        onSupplierAdded={handleSupplierAdded}
      />

      {/* Table */}
      <SupplierTable
        suppliers={suppliers}
        isLoading={isLoading}
        refetch={refetch}
        sortConfig={sortConfig}
        onSortChange={setSortConfig}
        handleEditSupplier={handleEditSupplier}
        handleDeleteSupplier={handleDeleteSupplier}
      />

      {/* Pagination */}
      {!isLoading && suppliers.length > 0 && (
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

      {/* Edit Modal */}
      {selectedSupplier?.id && (
        <EditSupplierModal
          open={openEdit}
          onOpenChange={setOpenEdit}
          supplierId={selectedSupplier.id}
          onSupplierUpdated={refetch}
        />
      )}

      {/* Delete Modal */}
      <DeleteSupplierModal
        open={openDelete}
        onClose={setOpenDelete}
        supplier={selectedSupplier}
        onDeleted={refetch}
      />
    </div>
  );
}
