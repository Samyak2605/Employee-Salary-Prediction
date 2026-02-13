"use client";

import { Suspense, useState, useCallback, useMemo, useEffect } from "react";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import BannerFilters from "./components/BannerFilters";
import BannerTable from "./components/BannerTable";
import { fetchBanners } from "@/lib/api/banners";
import Loading from "@/components/loading";
import type { Filters } from "@/types/banner";
import { toast } from "sonner";

function BannerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Get query params directly
  const rawStatus = searchParams.get("status");
  const rawType = searchParams.get("type");
  const rawSearch = searchParams.get("search") || "";

  const validStatus: Array<Filters["status"]> = ["ACTIVE", "INACTIVE", "ALL"];
  const status: Filters["status"] = validStatus.includes(
    rawStatus as Filters["status"],
  )
    ? (rawStatus as Filters["status"])
    : "ALL";

  const filters: Filters = {
    status,
    type: rawType || "ALL",
  };

  const [searchTerm, setSearchTerm] = useState(rawSearch);

  // Use TanStack Query to fetch banners
  const {
    data: allBanners,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["banners"],
    queryFn: () => fetchBanners(),
  });

  // Show toast error when fetch fails
  useEffect(() => {
    if (isError && error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch banners";
      toast.error(errorMessage);
    }
  }, [isError, error]);

  // Filter logic using useMemo to avoid recomputation
  const filteredBanners = useMemo(() => {
    if (!allBanners) return [];

    return allBanners.filter((b) => {
      const statusMatch =
        filters.status === "ALL" || b.status === filters.status;
      const typeMatch = filters.type === "ALL" || b.type === filters.type;
      const searchMatch =
        searchTerm === "" ||
        b.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(b.id).includes(searchTerm);

      return statusMatch && typeMatch && searchMatch;
    });
  }, [allBanners, filters.status, filters.type, searchTerm]);

  const handleFilterChange = useCallback(
    (key: keyof Filters, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(key, value);
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value);
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("search", value);
      } else {
        params.delete("search");
      }
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    const params = new URLSearchParams();
    params.set("status", "ALL");
    params.set("type", "ALL");
    router.push(`?${params.toString()}`, { scroll: false });
  }, [router]);

  // Handle loading state
  if (isLoading)
    return (
      <div className="mt-70">
        {" "}
        <Loading />{" "}
      </div>
    );

  // Handle error state
  if (isError) return <div>Error fetching banners</div>;

  return (
    <div>
      <BannerFilters
        filters={filters}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        onBannerAdded={() => refetch()}
        banners={allBanners || []}
      />
      <BannerTable banners={filteredBanners} isLoading={isLoading} />
    </div>
  );
}

export default function BannerPage() {
  return (
    <div className="min-h-screen">
      <Suspense>
        <BannerContent />
      </Suspense>
    </div>
  );
}
