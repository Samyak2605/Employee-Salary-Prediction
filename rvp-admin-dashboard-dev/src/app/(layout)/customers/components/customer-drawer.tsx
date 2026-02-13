"use client";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { FaRupeeSign } from "react-icons/fa";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Package, Calendar, TrendingUp } from "lucide-react";
import { fetchCustomerById } from "../../../../lib/api/customer";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { Item, StatCard, Summary } from "./InfoBlocks";
import Loading from "@/components/loading";
type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "failed";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending:
    "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200 border border-amber-300 dark:border-amber-700",
  processing:
    "bg-yellow-200 text-yellow-900 dark:bg-yellow-900/40 dark:text-yellow-200 border border-yellow-400 dark:border-yellow-600",
  shipped:
    "bg-sky-200 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200 border border-sky-400 dark:border-sky-600",
  completed:
    "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 border border-emerald-400 dark:border-emerald-600",
  cancelled:
    "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200 border border-zinc-400 dark:border-zinc-600",
  failed:
    "bg-rose-200 text-rose-900 dark:bg-rose-900/40 dark:text-rose-200 border border-rose-400 dark:border-rose-600",
};

const CHART_COLORS: Record<OrderStatus, string> = {
  pending: "#f59e0b",
  processing: "#eab308",
  shipped: "#0ea5e9",
  completed: "#10b981",
  cancelled: "#71717a",
  failed: "#ef4444",
};

interface CustomerDetail {
  id?: number | string;
  name?: string;
  mobile?: string;
  email?: string | null;
  status?: 0 | 1;
  onboardedAt?: string | null;
  onboardingDate?: string | null;
  [k: string]: unknown;
}

interface OrderItem {
  id?: number | string;
  status?: string | null;
  createdAt?: string | null;
  amount?: number | null;
  orderDate?: string | null;
  orderTotal?: number | null;
  [k: string]: unknown;
}

interface OrderSummaryLocal {
  totalOrders?: number;
  totalOrderValue?: number;
  firstOrderDate?: string | null;
  lastOrderDate?: string | null;
}

interface ApiCustomersResponseLocal {
  data?: {
    details?: CustomerDetail[];
    orderSummary?: OrderSummaryLocal;
    orders?: OrderItem[];
  };
  success?: boolean;
}

export function CustomerDrawer({
  open,
  onOpenChange,
  customerId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  customerId?: number | null;
}) {
  const { data, isLoading, isError } = useQuery<ApiCustomersResponseLocal>({
    queryKey: ["customer", customerId],
    queryFn: () => fetchCustomerById(customerId!),
    enabled: open && !!customerId,
    staleTime: 30000,
  });

  const customer = data?.data?.details?.[0];
  const summary = data?.data?.orderSummary ?? {};
  const orders = React.useMemo<OrderItem[]>(
    () => data?.data?.orders ?? [],
    [data],
  );

  // Sorting + Filtering
  const [orderSortBy, setOrderSortBy] = React.useState<
    "id" | "createdAt" | "amount" | "status"
  >("createdAt");
  const [orderSortDir, setOrderSortDir] = React.useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  const handleSortChange = (
    key: "id" | "createdAt" | "amount" | "status",
    dir: "asc" | "desc",
  ) => {
    setOrderSortBy(key);
    setOrderSortDir(dir);
  };

  const sortedOrders = React.useMemo(() => {
    const dir = orderSortDir === "asc" ? 1 : -1;
    return [...orders].sort((a, b) => {
      switch (orderSortBy) {
        case "id":
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * dir;
        case "createdAt":
          return (
            (new Date(a.createdAt || a.orderDate || 0).getTime() -
              new Date(b.createdAt || b.orderDate || 0).getTime()) *
            dir
          );
        case "amount":
          return (
            ((a.amount ?? a.orderTotal ?? 0) -
              (b.amount ?? b.orderTotal ?? 0)) *
            dir
          );
        case "status":
          return (a.status ?? "").localeCompare(b.status ?? "") * dir;
        default:
          return 0;
      }
    });
  }, [orders, orderSortBy, orderSortDir]);

  const filteredOrders = React.useMemo(() => {
    if (statusFilter === "all") return sortedOrders;
    return sortedOrders.filter(
      (o) => (o.status ?? "").toLowerCase() === statusFilter,
    );
  }, [sortedOrders, statusFilter]);

  // Process data for charts
  const statusData = React.useMemo(() => {
    const statusCount: Record<string, number> = {};
    orders.forEach((order: OrderItem) => {
      const status = (order.status ?? "").toString().toLowerCase() || "unknown";
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.entries(statusCount).map(([status, count]) => ({
      name: STATUS_LABEL[status as OrderStatus] || status,
      value: count,
      color: CHART_COLORS[status as OrderStatus] || "#94a3b8",
    }));
  }, [orders]);

  const orderChartData = React.useMemo(() => {
    const data = orders
      .filter((o) => o.createdAt || o.orderDate)
      .map((o) => {
        const rawDate = new Date(o.createdAt ?? o.orderDate!);
        const amount = Number(o.amount ?? o.orderTotal ?? 0);
        const dateLabel = rawDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        return {
          dateLabel,
          amount,
          rawDate,
          orderId: o.id,
        };
      })
      .sort((a, b) => {
        // Primary sort by date, secondary sort by order ID
        const dateDiff = a.rawDate.getTime() - b.rawDate.getTime();
        if (dateDiff !== 0) return dateDiff;
        return (Number(a.orderId) || 0) - (Number(b.orderId) || 0);
      });

    // Count occurrences of each date to handle duplicates
    const dateCount: Record<string, number> = {};
    return data.map((item) => {
      const count = dateCount[item.dateLabel] || 0;
      dateCount[item.dateLabel] = count + 1;
      // Make X-axis key unique by appending order number if duplicate date
      const xAxisKey = count > 0 
        ? `${item.dateLabel} (#${count + 1})` 
        : item.dateLabel;
      return {
        ...item,
        date: xAxisKey,
      };
    });
  }, [orders]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex h-[92vh] flex-col">
        <DrawerHeader className="shrink-0 border-b">
          <DrawerTitle className="text-2xl text-emerald-600">
            Customer Details
          </DrawerTitle>
        </DrawerHeader>

        {isLoading ? (
          <div className="mt-50">
            <Loading />
          </div>
        ) : isError || !customer ? (
          <div className="text-muted-foreground py-12 pb-8 text-center">
            {isError ? "Error loading customer data" : "No data available"}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pb-6">
            <Tabs
              defaultValue="profile"
              className="w-full px-3 py-4 sm:px-4 md:px-6"
            >
              <TabsList
                className="mx-auto mb-4 grid w-full max-w-md grid-cols-3
                  sm:mb-6"
              >
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="summary">Analytics</TabsTrigger>
                <TabsTrigger value="history">Order History</TabsTrigger>
              </TabsList>

              {/* Profile */}
              <TabsContent value="profile" className="mt-0 space-y-4">
                <Card className="border-2">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-start gap-6 md:flex-row">
                      <div className="shrink-0">
                        <Avatar
                          className="h-32 w-32 ring-4 ring-emerald-100
                            dark:ring-emerald-900"
                        >
                          <AvatarImage
                            src={`/placeholder.svg?height=160&width=160&query=avatar`}
                            alt={`${customer.name || "Customer"} avatar`}
                          />
                          <AvatarFallback
                            className="bg-linear-to-br from-emerald-400
                              to-emerald-600 text-3xl text-white"
                          >
                            {customer?.name
                              ?.split(" ")
                              ?.map((p: string) => p[0])
                              ?.join("")
                              ?.slice(0, 2)
                              ?.toUpperCase() || "CU"}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-2xl font-bold">
                            {customer.name}
                          </h3>
                          <span
                            className={`inline-block rounded-full px-3 py-1
                              text-xs font-semibold whitespace-nowrap ${
                                customer?.status === 1
                                  ? `border border-green-400 bg-green-100
                                    text-green-700 dark:border-green-600
                                    dark:bg-green-900 dark:text-green-300`
                                  : `border border-red-400 bg-red-100
                                    text-red-700 dark:border-red-600
                                    dark:bg-red-900 dark:text-red-300`
                              }`}
                          >
                            {customer?.status === 1 ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Item label="Mobile" value={customer.mobile || "—"} />
                          <Item label="Email" value={customer.email || "N/A"} />
                          <Item
                            label="Onboarded"
                            value={
                              customer.onboardedAt || customer.onboardingDate
                                ? new Date(
                                    customer.onboardedAt ||
                                      customer.onboardingDate!,
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "—"
                            }
                          />
                          <Item label="Customer ID" value={customerId || "—"} />
                        </dl>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats on Profile */}
                <div className="mt-15 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <StatCard
                    icon={<Package className="h-5 w-5 text-blue-600" />}
                    title="Total Orders"
                    value={summary.totalOrders ?? 0}
                  />
                  <StatCard
                    icon={<FaRupeeSign className="h-5 w-5 text-emerald-600" />}
                    title="Total Spent"
                    value={`₹${(summary.totalOrderValue ?? 0).toLocaleString()}`}
                  />
                  <StatCard
                    icon={<Calendar className="h-5 w-5 text-purple-600" />}
                    title="First Order"
                    value={
                      summary.firstOrderDate
                        ? new Date(summary.firstOrderDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )
                        : "—"
                    }
                  />
                  <StatCard
                    icon={<TrendingUp className="h-5 w-5 text-orange-600" />}
                    title="Last Order"
                    value={
                      summary.lastOrderDate
                        ? new Date(summary.lastOrderDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )
                        : "—"
                    }
                  />
                </div>
              </TabsContent>

              {/*analystic*/}
              <TabsContent
                value="summary"
                className="mt-0 space-y-4 sm:space-y-6"
              >
                <Card>
                  <CardContent
                    className="grid grid-cols-2 gap-3 p-4 pt-0 sm:gap-4 sm:p-6
                      lg:grid-cols-4"
                  >
                    <Summary
                      title="Total Orders"
                      value={summary.totalOrders ?? 0}
                      icon={<Package className="h-3 w-3 sm:h-4 sm:w-4" />}
                    />
                    <Summary
                      title="Total Order Value"
                      value={`₹${(summary.totalOrderValue ?? 0).toLocaleString()}`}
                      icon={<FaRupeeSign className="h-3 w-3 sm:h-4 sm:w-4" />}
                    />

                    <Summary
                      title="Average Order Value"
                      value={
                        summary?.totalOrderValue && summary?.totalOrders
                          ? `₹${Math.round(
                              (summary.totalOrderValue || 0) /
                                (summary.totalOrders || 1),
                            ).toLocaleString()}`
                          : "₹0"
                      }
                      icon={<TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />}
                    />
                    <Summary
                      title="Order Duration"
                      value={
                        summary.firstOrderDate && summary.lastOrderDate
                          ? `${Math.round(
                              (new Date(summary.lastOrderDate).getTime() -
                                new Date(summary.firstOrderDate).getTime()) /
                                (1000 * 60 * 60 * 24 * 30),
                            )} months`
                          : "—"
                      }
                      icon={<Calendar className="h-3 w-3 sm:h-4 sm:w-4" />}
                    />
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader className="p-4 sm:p-6">
                      <CardTitle className="text-base sm:text-lg">
                        Order Status Distribution
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-4 pt-0 sm:p-6">
                      {statusData.length > 0 ? (
                        <div className="w-full overflow-hidden">
                          <ResponsiveContainer
                            width="100%"
                            height={300}
                            className="h-[250px] sm:h-[300px]"
                          >
                            <PieChart>
                              <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                dataKey="value"
                                label={({
                                  name,
                                  percent,
                                  cx,
                                  cy,
                                  midAngle,
                                  innerRadius,
                                  outerRadius,
                                }) => {
                                  if (percent! < 0.05) return null;

                                  const RADIAN = Math.PI / 180;
                                  const radius =
                                    innerRadius +
                                    (outerRadius - innerRadius) * 1.5;
                                  const x =
                                    cx + radius * Math.cos(-midAngle! * RADIAN);
                                  const y =
                                    cy + radius * Math.sin(-midAngle! * RADIAN);

                                  return (
                                    <text
                                      x={x}
                                      y={y}
                                      textAnchor="middle"
                                      dominantBaseline="central"
                                      fontSize="12"
                                      fontWeight="600"
                                    >
                                      {`${name}: ${(percent! * 100).toFixed(0)}%`}
                                    </text>
                                  );
                                }}
                              >
                                {statusData.map((entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={entry.color}
                                  />
                                ))}
                              </Pie>

                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div
                          className="text-muted-foreground flex h-[250px]
                            items-center justify-center text-sm sm:h-[300px]"
                        >
                          No order data available
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="p-4 sm:p-6">
                      <CardTitle className="text-base sm:text-lg">
                        Order Trend Chart
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-4 pt-0 sm:p-6">
                      {orderChartData.length > 0 ? (
                        <ResponsiveContainer
                          width="100%"
                          height={250}
                          className="sm:h-[300px]"
                        >
                          <LineChart data={orderChartData}>
                            <CartesianGrid strokeDasharray="3 3" />

                            {/* X-axis → Order Date */}
                            <XAxis dataKey="date" tick={{ fontSize: 12 }} />

                            {/* Y-axis → Order Amount */}
                            <YAxis tick={{ fontSize: 12 }} />

                            <Tooltip
                              formatter={(value: number) => [
                                `₹${value.toLocaleString()}`,
                                "amount",
                              ]}
                              labelFormatter={(_label, payload) => {
                                if (payload && payload[0]) {
                                  const data = payload[0].payload;
                                  return `Date: ${data.dateLabel} | Order #${data.orderId}`;
                                }
                                return `Date: ${_label}`;
                              }}
                            />

                            <Line
                              type="monotone"
                              dataKey="amount"
                              stroke="#6366f1"
                              strokeWidth={2}
                              dot={{ fill: "#6366f1", r: 4 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div
                          className="text-muted-foreground flex h-[250px]
                            items-center justify-center text-sm sm:h-[300px]"
                        >
                          No order data available
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/*Order History section updated */}
              <TabsContent value="history" className="flex-1 overflow-y-auto">
                <Card>
                  <CardHeader
                    className="flex flex-wrap items-center justify-between
                      border-b"
                  >
                    {" "}
                    <CardTitle className="text-lg">Order History</CardTitle>
                    <Select
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                    >
                      {" "}
                      <SelectTrigger className="w-[180px]">
                        {" "}
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {Object.keys(STATUS_LABEL).map((k) => (
                          <SelectItem key={k} value={k}>
                            {STATUS_LABEL[k as OrderStatus]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardHeader>

                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <div className="max-h-[480px] overflow-y-auto">
                        <table className="w-full table-fixed text-sm">
                          <thead
                            className="dark:bg-background sticky top-0 bg-white"
                          >
                            <tr>
                              <SortableTableHeader
                                columns={[
                                  {
                                    key: "id",
                                    label: "Order ID",
                                    sortable: true,
                                  },
                                  {
                                    key: "createdAt",
                                    label: "Date",
                                    sortable: true,
                                  },
                                  {
                                    key: "amount",
                                    label: "Amount",
                                    sortable: true,
                                  },
                                  { key: "status", label: "Status" },
                                ]}
                                sortBy={orderSortBy}
                                sortDir={orderSortDir}
                                onSortChange={handleSortChange}
                              />
                            </tr>
                          </thead>

                          <tbody>
                            {filteredOrders.length ? (
                              filteredOrders.map((o, i) => (
                                <tr
                                  key={o.id || i}
                                  className="hover:bg-muted/30 border-t
                                    text-center transition-colors"
                                >
                                  <td className="w-1/4 px-4 py-3 font-medium">
                                    #{o.id || "—"}
                                  </td>
                                  <td
                                    className="text-muted-foreground w-1/4 px-4
                                      py-3"
                                  >
                                    {o.createdAt
                                      ? new Date(
                                          o.createdAt,
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                        })
                                      : o.orderDate
                                        ? new Date(
                                            o.orderDate,
                                          ).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                          })
                                        : "—"}
                                  </td>
                                  <td className="w-1/4 px-4 py-3 font-semibold">
                                    ₹
                                    {(
                                      o.amount ??
                                      o.orderTotal ??
                                      0
                                    ).toLocaleString()}
                                  </td>
                                  <td className="w-1/4 px-4 py-3">
                                    <span
                                      className={`inline-block w-20 rounded-full
                                        px-2 py-1 text-xs font-semibold sm:w-24
                                        sm:px-3 ${
                                          ORDER_STATUS_COLORS[
                                            (
                                              o.status ?? ""
                                            ).toLowerCase() as OrderStatus
                                          ] ||
                                          `bg-gray-200 text-gray-900
                                            dark:bg-gray-800 dark:text-gray-200`
                                        }`}
                                    >
                                      {STATUS_LABEL[
                                        (
                                          o.status ?? ""
                                        ).toLowerCase() as OrderStatus
                                      ] ||
                                        o.status ||
                                        "—"}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan={4}
                                  className="text-muted-foreground px-4 py-12
                                    text-center"
                                >
                                  <Package
                                    className="mx-auto mb-3 h-12 w-12
                                      opacity-20"
                                  />
                                  <p>No Orders Found</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
