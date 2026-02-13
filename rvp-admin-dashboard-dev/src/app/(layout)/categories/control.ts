"use client";

import type {
  ChildCategory,
  SubCategory,
  SuperCategory,
} from "@/types/categories";
import { useQuery } from "@tanstack/react-query";

async function fetcher<T>(url: string) {
  const response = await fetch(url);
  const result = (await response.json()) as APIResponse<T>;

  if (!result.success) {
    throw new Error(result.message);
  }

  return result.data;
}

export function useFetchCategories() {
  const superQuery = useQuery({
    queryKey: ["categories", "super"],
    queryFn: () => fetcher<SuperCategory[]>("/api/products/categories/super"),
  });

  const subQuery = useQuery({
    queryKey: ["categories", "sub"],
    queryFn: () => fetcher<SubCategory[]>("/api/products/categories/sub"),
  });

  const childQuery = useQuery({
    queryKey: ["categories", "child"],
    queryFn: () => fetcher<ChildCategory[]>("/api/products/categories/child"),
  });

  return {
    superCategories: superQuery.data ?? [],
    subCategories: subQuery.data ?? [],
    childCategories: childQuery.data ?? [],
    loading: superQuery.isLoading || subQuery.isLoading || childQuery.isLoading,
    error: superQuery.error || subQuery.error || childQuery.error,
    refetch: () => {
      superQuery.refetch();
      subQuery.refetch();
      childQuery.refetch();
    },
  };
}
