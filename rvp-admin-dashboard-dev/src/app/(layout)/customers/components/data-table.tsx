"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, ChevronUp, ChevronDown, Eye } from "lucide-react";
import { Customer } from "@/types/customer";
import Loading from "@/components/loading";

type SortKey =
  | "id"
  | "name"
  | "mobile"
  | "orders"
  | "onboardingDate"
  | "status";
type SortDir = "asc" | "desc";

interface CustomersTableProps {
  data: Customer[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (ps: number) => void;
  isLoading: boolean;
  sortBy: SortKey;
  sortDir: SortDir;
  onSortChange: (key: SortKey, dir: SortDir) => void;
  onView: (c: Customer) => void;
}

export function CustomersTable({
  data,
  isLoading,
  sortBy,
  sortDir,
  onSortChange,
  onView,
}: CustomersTableProps) {
  const safeData = useMemo(() => data ?? [], [data]);
  const [loadingCustomerId, setLoadingCustomerId] = useState<number | null>(
    null,
  );

  const SortArrow = ({ col }: { col: SortKey }) => {
    if (sortBy !== col)
      return <ArrowUpDown className="ml-1 h-4 w-4 opacity-40" />;

    return sortDir === "asc" ? (
      <ChevronUp className="ml-1 h-4 w-4 text-emerald-600" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4 text-emerald-600" />
    );
  };

  const handleSort = (key: SortKey) => {
    const newDir: SortDir =
      sortBy === key && sortDir === "asc" ? "desc" : "asc";
    onSortChange(key, newDir);
  };

  const handleViewClick = async (c: Customer) => {
    setLoadingCustomerId(c.id);
    try {
      await onView(c);
    } finally {
      setLoadingCustomerId(null);
    }
  };

  // 🔥 Same layout structure as OrderTable
  const columns = [
    { key: "id", label: "ID", width: "50px", sortable: true },
    { key: "name", label: "Customer", width: "90px", sortable: true },
    { key: "mobile", label: "Mobile", width: "70px", sortable: true },
    {
      key: "onboardingDate",
      label: "Onboarding Date",
      width: "90px",
      sortable: true,
    },
    { key: "status", label: "Status", width: "50px", sortable: false },
    { key: "actions", label: "Actions", width: "50px", sortable: false },
  ] as const;

  const renderCell = (key: string, c: Customer) => {
    switch (key) {
      case "id":
        return c.id;

      case "name":
        return (
          <div className="text-center text-sm">
            <div className="font-medium">{c.name}</div>
            <div className="text-muted-foreground text-xs">
              Referred by: {c.referredBy ? c.referredBy.name : "N/A"}
            </div>
          </div>
        );

      case "mobile":
        return c.mobile;

      case "onboardingDate":
        return c.onboardingDate
          ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
              new Date(c.onboardingDate),
            )
          : "—";

      case "status":
        return (
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              c.status === 1
                ? "border border-green-400 bg-green-100 text-green-700 dark:border-green-600 dark:bg-green-900 dark:text-green-300"
                : "border border-red-400 bg-red-100 text-red-700 dark:border-red-600 dark:bg-red-900 dark:text-red-300"
            }`}
          >
            {c.status === 1 ? "Active" : "Inactive"}
          </span>
        );

      case "actions":
        const isLoadingThis = loadingCustomerId === c.id;
        return (
          <Button
            size="sm"
            className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => handleViewClick(c)}
            disabled={isLoadingThis}
          >
            {isLoadingThis ? (
              <>
                <svg
                  className="mr-1 h-4 w-4 animate-spin text-blue-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                View
              </>
            ) : (
              <>
                <Eye className="mr-1 h-4 w-4 text-blue-600" /> View
              </>
            )}
          </Button>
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
                className="text-muted-foreground py-20 text-center"
              >
                <Loading />
              </TableCell>
            </TableRow>
          ) : safeData.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-gray-500 dark:text-gray-400"
              >
                No customers found.
              </TableCell>
            </TableRow>
          ) : (
            safeData.map((c) => (
              <TableRow key={c.id}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="px-4 py-3 text-center align-middle"
                  >
                    {renderCell(col.key, c)}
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
