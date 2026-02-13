"use client";

import { Suspense, useMemo, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import CouponFilters from "./components/CouponFilters";
import CouponTable from "./components/CouponTable";
import { fetchCoupons } from "@/lib/api/coupons";
import type { Filters } from "@/types/coupon";

export default function CouponPage() {
  return (
    <Suspense>
      <CouponContent />
    </Suspense>
  );
}

function CouponContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Filters>({
    status: "ALL",
    amountType: "ALL",
  });

  const {
    data: coupons = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["coupons"],
    queryFn: fetchCoupons,
  });

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      const statusMatch =
        filters.status === "ALL" || filters.status === c.status.toString();

      const amountTypeMatch =
        filters.amountType === "ALL" || c.type === filters.amountType;

      const title = c.title || "";
      const code = c.code || "";

      const searchMatch =
        searchTerm === "" ||
        code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        title.toLowerCase().includes(searchTerm.toLowerCase());

      return statusMatch && amountTypeMatch && searchMatch;
    });
  }, [coupons, filters, searchTerm]);

  const handleFilterChange = useCallback(
    (key: keyof Filters, value: string) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      refetch(); // trigger fresh fetch when filter changes
    },
    [refetch],
  );

  const clearFilters = useCallback(() => {
    setFilters({ status: "ALL", amountType: "ALL" });
    setSearchTerm("");
  }, []);

  return (
    <div className="min-h-screen">
      <CouponFilters
        filters={filters}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        onCouponAdded={refetch}
        coupons={coupons}
        refetch={refetch}
      />

      <CouponTable
        coupons={filteredCoupons}
        isLoading={isLoading}
        onCouponUpdated={refetch}
        refetch={refetch}
      />
    </div>
  );
}
