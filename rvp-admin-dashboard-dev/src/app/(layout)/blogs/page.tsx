"use client";

import { Suspense, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import BlogFilters from "./components/BlogFilters";
import BlogTable from "./components/BlogTable";
import AddBlogModal from "./components/AddBlogModal";
import Pagination from "./components/Pagination";
import { fetchBlogs } from "@/lib/api/blog";
import { SortingOrder } from "@/types/order";
import { BlogSortOptions } from "@/types/blog";
import Loading from "@/components/loading";

export default function BlogPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<Loading />}>
        <BlogContent />
      </Suspense>
    </div>
  );
}

function BlogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page") ?? "1");
  const limit = Number(searchParams.get("limit") ?? "10");

  const searchTerm = searchParams.get("search") ?? "";

  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;
  const sortBy = (searchParams.get("sortBy") ?? "id") as BlogSortOptions;

  const publishedFrom = searchParams.get("publishedFrom") ?? "";
  const publishedTo = searchParams.get("publishedTo") ?? "";
  const modifiedFrom = searchParams.get("modifiedFrom") ?? "";
  const modifiedTo = searchParams.get("modifiedTo") ?? "";

  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "blogs",
      searchTerm,
      page,
      limit,
      sortBy,
      sort,
      publishedFrom,
      publishedTo,
      modifiedFrom,
      modifiedTo,
    ],
    queryFn: () =>
      fetchBlogs({
        page,
        limit,
        sort,
        sortBy,
        search: searchTerm || undefined,
        publishedFrom: publishedFrom || undefined,
        publishedTo: publishedTo || undefined,
        modifiedFrom: modifiedFrom || undefined,
        modifiedTo: modifiedTo || undefined,
      }),
  });

  const blogs = data?.blogs || [];
  const totalPages = data?.totalPages || 0;

  const handleSortChange = useCallback(
    (newSortBy: BlogSortOptions, newSort: SortingOrder) => {
      const params = new URLSearchParams(searchParams);
      params.set("sortBy", newSortBy);
      params.set("sort", newSort);
      router.replace(`${pathname}?${params.toString()}`);
    },
    [searchParams, pathname, router],
  );

  const clearFilters = useCallback(() => {
    router.replace("/blogs");
  }, [router]);

  const onBlogAdded = useCallback(() => {
    // Refetch will happen automatically via query invalidation
  }, []);

  if (isError) return <h1>Failed to fetch blogs</h1>;

  return (
    <div className="min-h-screen">
      <BlogFilters
        onClearFilters={clearFilters}
        onAddClick={() => setModalOpen(true)}
      />

      <BlogTable
        blogs={blogs}
        isLoading={isLoading}
        sortBy={sortBy}
        sort={sort}
        onSortChange={handleSortChange}
        onBlogUpdated={() => {}}
        refetch={() => {}}
      />

      <Pagination page={page} rowsPerPage={limit} totalPages={totalPages} />

      <AddBlogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onBlogAdded={onBlogAdded}
      />
    </div>
  );
}
