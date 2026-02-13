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
import { ArrowUpDown, ChevronUp, ChevronDown, Eye } from "lucide-react";
import type { WalletTransaction } from "@/types/wallet";
import Loading from "@/components/loading";

type SortKey = "id" | "name" | "message" | "status" | "amount" | "created";
type SortDir = "asc" | "desc";

type WalletTableProps = {
  transactions: WalletTransaction[];
  isLoading: boolean;
  sortConfig: {
    key: SortKey;
    direction: SortDir;
  } | null;
  onSortChange: (config: { key: SortKey; direction: SortDir }) => void;
  onView: (transaction: WalletTransaction) => void;
};

export default function WalletTable({
  transactions,
  isLoading,
  sortConfig,
  onSortChange,
  onView,
}: WalletTableProps) {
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

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(dateObj);
  };

  const formatAmount = (amount: number, status: string) => {
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);

    return status.toLowerCase() === "credit" ? `+${formatted}` : `-${formatted}`;
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    const statusLower = status.toLowerCase();
    return statusLower === "credit"
      ? `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`
      : `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`;
  };

  if (isLoading) {
    return <Loading />;
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
        <p className="text-gray-500 dark:text-gray-400">
          No wallet transactions found.
        </p>
      </div>
    );
  }

  const columns = [
    { key: "id", label: "ID", width: "80px", sortable: true },
    { key: "name", label: "Name", width: "150px", sortable: true },
    { key: "message", label: "Message", width: "200px", sortable: true },
    { key: "status", label: "Status", width: "120px", sortable: true },
    { key: "amount", label: "Amount", width: "150px", sortable: true },
    { key: "created", label: "Time", width: "180px", sortable: true },
    { key: "action", label: "Action", width: "100px", sortable: false },
  ] as const;

  const renderCell = (key: string, transaction: WalletTransaction) => {
    switch (key) {
      case "id":
        return <span className="font-medium">{transaction.id}</span>;
      case "name":
        return transaction.name;
      case "message":
        return (
          <span className="max-w-[200px] truncate block">
            {transaction.message}
          </span>
        );
      case "status":
        return (
          <span className={getStatusBadge(transaction.status)}>
            {transaction.status.charAt(0).toUpperCase() +
              transaction.status.slice(1)}
          </span>
        );
      case "amount":
        return (
          <span
            className={
              transaction.status.toLowerCase() === "credit"
                ? "font-semibold text-green-600 dark:text-green-400"
                : "font-semibold text-red-600 dark:text-red-400"
            }
          >
            {formatAmount(transaction.amount, transaction.status)}
          </span>
        );
      case "created":
        return (
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatDate(transaction.created)}
          </span>
        );
      case "action":
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onView(transaction)}
            className="gap-1"
          >
            <Eye className="h-4 w-4" />
            View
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
                className={`text-center select-none px-4 py-3 ${col.sortable ? "cursor-pointer hover:bg-muted/40" : ""}`}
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
          {transactions.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-gray-500 dark:text-gray-400"
              >
                No wallet transactions found.
              </TableCell>
            </TableRow>
          ) : (
            transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="px-4 py-3 text-center align-middle"
                  >
                    {renderCell(col.key, transaction)}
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

