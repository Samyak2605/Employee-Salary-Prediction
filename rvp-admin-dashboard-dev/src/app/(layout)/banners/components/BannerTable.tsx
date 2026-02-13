"use client";

import { useMemo, useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Banner } from "@/types/banner";
import BannerRow from "./BannerRow";
import Loading from "@/components/loading";
import { changeBannerStatus } from "@/actions/banners";
import { toast } from "sonner";
import { SortableTableHeader } from "@/components/SortableTableHeader";

import EditBannerModal from "./EditBannerModal";
import DeleteConfirmModal from "./DeleteConfirmModal";

type SortKey = keyof Banner;
type SortDir = "asc" | "desc";

export default function BannerTable({
  banners,
  isLoading,
}: {
  banners?: Banner[];
  isLoading?: boolean;
}) {
  const queryClient = useQueryClient();
  const [editBanner, setEditBanner] = useState<Banner | null>(null);
  const [deleteBanner, setDeleteBanner] = useState<Banner | null>(null);

  const [sortBy, setSortBy] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSortChange = useCallback((key: SortKey, dir: SortDir) => {
    setSortBy(key);
    setSortDir(dir);
  }, []);

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: number;
      status: "ACTIVE" | "INACTIVE";
    }) => {
      const result = await changeBannerStatus(id, status === "ACTIVE" ? "1" : "0");
      if (!result.success) {
        throw new Error(result.message);
      }
      return { id, status };
    },

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["banners"] });
      const prev = queryClient.getQueryData<Banner[]>(["banners"]);
      queryClient.setQueryData<Banner[]>(["banners"], (old) =>
        old ? old.map((b) => (b.id === id ? { ...b, status } : b)) : [],
      );
      return { prev };
    },

    onError: (error, _, ctx) => {
      toast.error(error instanceof Error ? error.message : "Failed to update banner status");
      if (ctx?.prev) queryClient.setQueryData(["banners"], ctx.prev);
    },

    onSuccess: (_, { status }) => {
      toast.success(
        status === "ACTIVE"
          ? "Banner activated successfully"
          : "Banner deactivated successfully",
      );
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: ["banners"] }),
  });

  const handleStatusToggle = (id: number, newStatus: "ACTIVE" | "INACTIVE") =>
    statusMutation.mutate({ id, status: newStatus });

  const sortedBanners = useMemo(() => {
    if (!banners) return [];
    const sorted = [...banners].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];
      if (typeof A === "number" && typeof B === "number")
        return sortDir === "asc" ? A - B : B - A;
      return sortDir === "asc"
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A));
    });
    return sorted;
  }, [banners, sortBy, sortDir]);

  // Now ANY column can be used safely
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "100px" },
    { key: "img", label: "Banner", sortable: false, width: "180px" },
    { key: "status", label: "Status", sortable: true, width: "140px" },
    { key: "type", label: "Type", sortable: true, width: "140px" },
    { key: "actions", label: "Actions", sortable: false, width: "160px" },
  ] as const;

  return (
    <div
      className="relative w-full overflow-x-auto rounded-lg border
        border-gray-200 px-4 shadow-lg md:px-6 dark:border-gray-700"
    >
      {statusMutation.isPending && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <Loading />
        </div>
      )}

      <table className="w-full min-w-[850px] table-fixed">
        <thead className="sticky top-0 z-10">
          <tr>
            <SortableTableHeader
              columns={columns}
              sortBy={sortBy}
              sortDir={sortDir}
              onSortChange={handleSortChange}
            />
          </tr>
        </thead>

        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={5} className="py-20 text-center">
                <Loading />
              </td>
            </tr>
          ) : sortedBanners.length > 0 ? (
            sortedBanners.map((banner) => (
              <BannerRow
                key={banner.id}
                banner={banner}
                onStatusToggle={handleStatusToggle}
                onEdit={() => setEditBanner(banner)}
                onDelete={() => setDeleteBanner(banner)}
              />
            ))
          ) : (
            <tr>
              <td colSpan={5} className="py-8 text-center">
                No banners found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editBanner && (
        <EditBannerModal
          banner={editBanner}
          open={!!editBanner}
          onOpenChange={() => setEditBanner(null)}
        />
      )}

      {deleteBanner && (
        <DeleteConfirmModal
          banner={deleteBanner}
          open={!!deleteBanner}
          onClose={() => setDeleteBanner(null)}
        />
      )}
    </div>
  );
}
