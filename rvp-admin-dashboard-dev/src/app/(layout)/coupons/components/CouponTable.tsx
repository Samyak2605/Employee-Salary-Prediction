"use client";

import { changeCouponStatus } from "@/actions/coupons";
import Loading from "@/components/loading";
import type { Coupon } from "@/types/coupon";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import EditCouponModal from "./EditCouponModal";
import DeleteCouponModal from "./DeleteCouponModal";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import Image from "next/image";
import { Switch } from "@/components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";

export default function CouponTable({
  coupons,
  isLoading,
  onCouponUpdated,
  refetch,
}: {
  coupons?: Coupon[];
  isLoading?: boolean;
  onCouponUpdated: () => void;
  refetch: () => void;
}) {
  const [couponList, setCouponList] = useState<Coupon[]>(coupons || []);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deleteCouponItem, setDeleteCouponItem] = useState<Coupon | null>(null);

  useEffect(() => {
    if (coupons) setCouponList(coupons);
  }, [coupons]);

  // --- SORTING STATE ---
  const [sortBy, setSortBy] = useState<keyof Coupon>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSortChange = (key: keyof Coupon, dir: "asc" | "desc") => {
    setSortBy(key);
    setSortDir(dir);
    refetch();
  };

  // --- COLUMNS ---
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "85px" },
    { key: "image", label: "Image", sortable: false, width: "80px" },
    { key: "code", label: "Code", sortable: true, width: "90px" },
    { key: "type", label: "Type", sortable: true, width: "100px" },
    { key: "amount", label: "Amount", sortable: true, width: "110px" },
    {
      key: "minOrderAmount",
      label: "Min Order",
      sortable: true,
      width: "130px",
    },
    {
      key: "maxDiscountAmount",
      label: "Max Discount",
      sortable: true,
      width: "160px",
    },
    { key: "endDate", label: "Expiry", sortable: true, width: "140px" },
    { key: "status", label: "Status", sortable: false, width: "110px" },
    { key: "actions", label: "Actions", sortable: false, width: "150px" },
  ] as const;

  // --- SORTED DATA ---
  const sortedCoupons = useMemo(() => {
    return [...couponList].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      // Date sorting
      if (sortBy === "endDate") {
        const aTime = new Date(A as string).getTime();
        const bTime = new Date(B as string).getTime();
        return sortDir === "asc" ? aTime - bTime : bTime - aTime;
      }

      // Number sorting
      if (typeof A === "number" && typeof B === "number") {
        return sortDir === "asc" ? A - B : B - A;
      }

      // String sorting
      return sortDir === "asc"
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A));
    });
  }, [couponList, sortBy, sortDir]);

  // --- RENDER CELL DYNAMIC ---
  const renderCell = (key: string, c: Coupon) => {
    switch (key) {
      case "id":
        return c.id;

      case "image":
        return (
          <div className="relative h-14 w-24 overflow-hidden rounded-lg border border-gray-300 bg-white">
            <Image
              src={c.image ?? "/placeholder.png"}
              alt="Coupon"
              fill
              className="object-contain"
            />
          </div>
        );

      case "code":
        return <span className="font-medium">{c.code}</span>;

      case "type":
        return c.type ?? "Not given";

      case "amount":
        return `₹${c.amount}`;

      case "minOrderAmount":
        return `₹${c.minOrderAmount}`;

      case "maxDiscountAmount":
        return `₹${c.maxDiscountAmount}`;

      case "endDate":
        return new Date(c.endDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

      case "status":
        return (
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              c.status === 1
                ? "border border-green-400 bg-green-100 text-green-700"
                : "border border-red-400 bg-red-100 text-red-700"
            }`}
          >
            {c.status === 1 ? "ACTIVE" : "INACTIVE"}
          </span>
        );

      case "actions":
        return (
          <div className="flex items-center justify-center gap-2">
            <Switch
              checked={c.status === 1}
              onCheckedChange={(checked) =>
                handleStatusToggle(c.id, checked ? 1 : 0)
              }
              className={c.status === 1 ? "bg-green-600" : "bg-gray-500"}
            />

            <button
              onClick={() => {
                setEditingCoupon(c);
                setEditModalOpen(true);
              }}
              className="rounded-full p-2 text-blue-600 hover:bg-blue-100"
            >
              <Pencil className="h-4 w-4" />
            </button>

            <button
              onClick={() => setDeleteCouponItem(c)}
              className="rounded-full p-2 text-red-600 hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );

      default:
        return "-";
    }
  };

  // --- STATUS TOGGLE ---
  const handleStatusToggle = (id: number, newStatus: 1 | 0) => {
    setCouponList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c)),
    );

    changeCouponStatus(id, newStatus);
    toast.success(`${newStatus === 1 ? "Enabled" : "Disabled"} coupon`);
  };

  return (
    <>
      <div className="relative w-full overflow-x-auto rounded-lg border shadow">
        <table
          className="w-full min-w-[950px] border-collapse text-sm md:text-base"
        >
          <thead className="sticky top-0">
            <tr className="border-b">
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
                <td colSpan={columns.length} className="py-20 text-center">
                  <Loading />
                </td>
              </tr>
            ) : sortedCoupons.length > 0 ? (
              sortedCoupons.map((c) => (
                <tr key={c.id} className="border-b hover:bg-gray-50">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-4 py-3 text-center"
                      style={{ width: col.width, minWidth: col.width }}
                    >
                      {renderCell(col.key, c)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-8 text-center text-gray-500"
                >
                  No coupons found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <EditCouponModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        onCouponUpdated={onCouponUpdated}
        couponId={editingCoupon?.id ?? 0}
      />

      {deleteCouponItem && (
        <DeleteCouponModal
          coupon={deleteCouponItem}
          open={!!deleteCouponItem}
          onClose={() => setDeleteCouponItem(null)}
          onDeleted={onCouponUpdated}
        />
      )}
    </>
  );
}
