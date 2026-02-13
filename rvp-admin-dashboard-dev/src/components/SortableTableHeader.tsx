"use client";

import { ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type ColumnKey<T extends string> =
  | T
  | "actions"
  | "address"
  | "delivery"
  | "id";            



interface SortableTableHeaderProps<T extends string> {
  columns: ReadonlyArray<{
    key: ColumnKey<T>;
    label: string;
    width?: string;
    sortable?: boolean; 
  }>;
  sortBy: T;
  sortDir: "asc" | "desc";
  onSortChange: (key: T, dir: "asc" | "desc") => void;
  columnWidth?: string;
}

export function SortableTableHeader<T extends string>({
  columns,
  sortBy,
  sortDir,
  onSortChange,
  columnWidth = "auto",
}: SortableTableHeaderProps<T>) {
const handleSort = (key: ColumnKey<T>, sortable?: boolean) => {
  if (!sortable || key === "actions" || key === "address" || key === "delivery") return;
  const newDir = sortBy === key && sortDir === "asc" ? "desc" : "asc";
  onSortChange(key as T, newDir);
};


  const SortArrow = ({ col, sortable }: { col: ColumnKey<T>; sortable?: boolean }) => {
    if (!sortable) return null; 
    if (sortBy !== col) return <ArrowUpDown className="  ml-1 h-4 w-4 opacity-40" />;
    return sortDir === "asc" ? (
      <ChevronUp className="ml-1 h-4 w-4 text-emerald-600" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4 text-emerald-600" />
    );
  };

  return (
    <>
      {columns.map((col) => (
        <th
          key={col.key}
         style={{ width: col.width ?? columnWidth, minWidth: col.width ?? columnWidth }}

          className={cn(
            "px-4 py-3 font-semibold  text-center border-b border-gray-200 dark:border-gray-800",
            col.sortable && "cursor-pointer select-none" 
          )}
          onClick={() => handleSort(col.key, col.sortable)}
        >
          <div className="flex justify-center  items-center gap-1">
            {col.label}
            <SortArrow col={col.key} sortable={col.sortable} />
          </div>
        </th>
      ))}
    </>
  );
}
