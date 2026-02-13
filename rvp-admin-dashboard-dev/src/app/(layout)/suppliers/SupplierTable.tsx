"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ChevronUp, ChevronDown, Eye, Pencil, Trash2 } from "lucide-react";
import { resolveImageURL } from "@/lib/utils";
import type { Supplier } from "@/types/suppliers";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Loading from "@/components/loading";

type SortKey = "id" | "name" | "createdAt" | "status";
type SortDir = "asc" | "desc";

type SupplierTableProps = {
  suppliers: Supplier[];
  isLoading: boolean;
  refetch: () => void;
  sortConfig: {
    key: SortKey;
    direction: SortDir;
  } | null;
  onSortChange: (config: { key: SortKey; direction: SortDir }) => void;
  handleEditSupplier: (supplierId: number) => void;
  handleDeleteSupplier: (supplier: Supplier) => void;
};

export default function SupplierTable({
  suppliers,
  isLoading,
  sortConfig,
  onSortChange,
  handleEditSupplier,
  handleDeleteSupplier,
}: SupplierTableProps) {
  const router = useRouter();
  const [actionLoading, setActionLoading] = useState<{
    id: number;
    type: "view" | "edit" | "delete";
  } | null>(null);

  const SortArrow = ({ col }: { col: SortKey }) => {
    if (sortConfig?.key !== col)
      return <ArrowUpDown className="ml-1 h-4 w-4 opacity-40" />;

    return sortConfig.direction === "asc" ? (
      <ChevronUp className="ml-1 h-4 w-4 text-emerald-600" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4 text-emerald-600" />
    );
  };

  const handleSort = (key: SortKey) => {
    const newDir: SortDir =
      sortConfig?.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    onSortChange({ key, direction: newDir });
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
      new Date(dateString)
    );
  };

  const handleViewClick = async (supplier: Supplier) => {
    setActionLoading({ id: supplier.id, type: "view" });
    try {
      router.push(`/suppliers/${supplier.id}`);
    } finally {
      // Small delay to show loading state before navigation
      setTimeout(() => setActionLoading(null), 300);
    }
  };

  const handleEditClick = async (supplierId: number) => {
    setActionLoading({ id: supplierId, type: "edit" });
    try {
      await handleEditSupplier(supplierId);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteClick = async (supplier: Supplier) => {
    setActionLoading({ id: supplier.id, type: "delete" });
    try {
      await handleDeleteSupplier(supplier);
    } finally {
      setActionLoading(null);
    }
  };

  const columns = [
    { key: "id", label: "ID", width: "50px", sortable: true },
    { key: "image", label: "Image", width: "25px", sortable: false },
    { key: "name", label: "Supplier", width: "100px", sortable: true },
    { key: "createdAt", label: "Created At", width: "90px", sortable: true },
    { key: "status", label: "Status", width: "70px", sortable: false },
    { key: "actions", label: "Actions", width: "100px", sortable: false },
  ] as const;

  const renderCell = (key: string, supplier: Supplier) => {
    switch (key) {
      case "id":
        return supplier.id;

      case "image":
        return (
          <div className="flex h-11 w-11 bg-amber-200 items-center justify-center overflow-hidden rounded-lg border ">
            <Image
              src={resolveImageURL(supplier.image)}
              alt={supplier.name}
              width={44}
              height={44}
              className="h-full w-full bg-amber-700 object-cover"
            />
          </div>
        );

      case "name":
        return (
          <div className="text-sm">
            <div className="font-medium">{supplier.name}</div>
          </div>
        );

      case "createdAt":
        return formatDate(supplier.createdAt);

      case "status":
        return (
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              supplier.status === 1
                ? "border border-green-400 bg-green-100 text-green-700 dark:border-green-600 dark:bg-green-900 dark:text-green-300"
                : "border border-red-400 bg-red-100 text-red-700 dark:border-red-600 dark:bg-red-900 dark:text-red-300"
            }`}
          >
            {supplier.status === 1 ? "Active" : "Inactive"}
          </span>
        );

      case "actions":
        const isViewLoading = actionLoading?.id === supplier.id && actionLoading?.type === "view";
        const isEditLoading = actionLoading?.id === supplier.id && actionLoading?.type === "edit";
        const isDeleteLoading = actionLoading?.id === supplier.id && actionLoading?.type === "delete";
        const isAnyLoading = actionLoading?.id === supplier.id;

        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleViewClick(supplier)}
              disabled={isAnyLoading}
            >
              {isViewLoading ? (
                <>
                  <svg className="mr-1 h-4 w-4 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  View
                </>
              ) : (
                <>
                  <Eye className="mr-1 h-4 w-4" /> View
                </>
              )}
            </Button>
            <Button
              size="sm"
              className="bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleEditClick(supplier.id)}
              disabled={isAnyLoading}
            >
              {isEditLoading ? (
                <svg className="h-4 w-4 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <Pencil className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="sm"
              className="border border-red-600 bg-transparent text-red-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleDeleteClick(supplier)}
              disabled={isAnyLoading}
            >
              {isDeleteLoading ? (
                <svg className="h-4 w-4 animate-spin text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mt-4 overflow-x-auto rounded-md border">
      <Table className="min-w-[900px] table-fixed">
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                style={{ width: col.width, minWidth: col.width }}
                onClick={() => col.sortable && handleSort(col.key as SortKey)}
                className={`cursor-pointer text-center select-none ${
                  col.sortable ? "hover:bg-muted/40" : ""
                }`}
              >
                <div className="flex items-center justify-center">
                  {col.label}
                  {col.sortable && <SortArrow col={col.key as SortKey} />}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-muted-foreground  py-20 text-center"
              >
                <Loading />
              </TableCell>
            </TableRow>
          ) : suppliers.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-gray-500 dark:text-gray-400"
              >
                No suppliers found.
              </TableCell>
            </TableRow>
          ) : (
            suppliers.map((supplier) => (
              <TableRow key={supplier.id}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="px-4 py-3 text-center align-middle"
                  >
                    {renderCell(col.key, supplier)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}