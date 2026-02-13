import { OrderStatus } from "@/types/order";

export const STATUS_ORDER: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "completed",
  "cancelled",
  "failed",
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending:
    "border border-amber-400 bg-amber-100 text-amber-700 " +
    "dark:border-amber-600 dark:bg-amber-900 dark:text-amber-300",

  processing:
    "border border-yellow-500 bg-yellow-100 text-yellow-700 " +
    "dark:border-yellow-600 dark:bg-yellow-900 dark:text-yellow-300",

  shipped:
    "border border-sky-500 bg-sky-100 text-sky-700 " +
    "dark:border-sky-600 dark:bg-sky-900 dark:text-sky-300",

  completed:
    "border border-emerald-500 bg-emerald-100 text-emerald-700 " +
    "dark:border-emerald-600 dark:bg-emerald-900 dark:text-emerald-300",

  cancelled:
    "border border-rose-500 bg-rose-100 text-rose-700 " +
    "dark:border-rose-600 dark:bg-rose-900 dark:text-rose-300",

  failed:
    "border border-red-500 bg-red-100 text-red-700 " +
    "dark:border-red-600 dark:bg-red-900 dark:text-red-300",
};

