"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Loading from "@/components/loading";
import { ORDER_STATUS_COLORS, STATUS_LABEL } from "@/app/(layout)/orders/components/status-badge";
import type { OrderStatus } from "@/types/order";
import { fetchSupplierOrders } from "@/lib/api/suppliers";

// Helper function to get default dates
const getDefaultDates = () => {
  const today = new Date();
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(today.getMonth() - 1);
  
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(oneMonthAgo),
    endDate: formatDate(today),
  };
};

export default function SupplierOrdersTab({ supplierId }: { supplierId: number }) {
  const defaultDates = getDefaultDates();
  const [startDate, setStartDate] = useState(defaultDates.startDate);
  const [endDate, setEndDate] = useState(defaultDates.endDate);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Fetch orders using React Query
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["supplier-orders", supplierId, startDate, endDate, page],
    queryFn: () => fetchSupplierOrders(supplierId, startDate, endDate, page, 20),
    staleTime: 30000,
    enabled: !!supplierId, // Only fetch if supplierId exists
  });

  const handleSubmit = () => {
    setPage(1);
    refetch();
  };

  const handleFilterClick = (filter: string) => {
    setSelectedFilter(filter);
    setPage(1);
    // Calculate dates based on filter
    const today = new Date();
    const start = new Date();

    switch (filter) {
      case "7D":
        start.setDate(today.getDate() - 7);
        break;
      case "15D":
        start.setDate(today.getDate() - 15);
        break;
      case "30D":
        start.setDate(today.getDate() - 30);
        break;
    }

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    setStartDate(formatDate(start));
    setEndDate(formatDate(today));
  };

  const orders = data?.data?.orders || [];
  const summary = data?.data?.summary || null;
  const pagination = data?.data?.pagination || { totalPages: 0, currentPage: 1, totalItems: 0 };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="mb-6 text-lg font-semibold">Orders</h3>

        <div className="mb-6 flex flex-wrap items-end gap-4">
          {/* Start Date */}
          <div className="space-y-2">
            <Label>Start Date:</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-48"
            />
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <Label>End Date:</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-48"
            />
          </div>

          {/* Filter Buttons */}
          <div className="space-y-2">
            <Label>Filter:</Label>
            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Submit
              </Button>
              <Button
                variant={selectedFilter === "7D" ? "default" : "outline"}
                onClick={() => handleFilterClick("7D")}
              >
                7D
              </Button>
              <Button
                variant={selectedFilter === "15D" ? "default" : "outline"}
                onClick={() => handleFilterClick("15D")}
              >
                15D
              </Button>
              <Button
                variant={selectedFilter === "30D" ? "default" : "outline"}
                onClick={() => handleFilterClick("30D")}
              >
                30D
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-lg border p-4">
              <div className="text-sm text-gray-600">Total Orders</div>
              <div className="text-2xl font-bold">{pagination.totalItems || 0}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-gray-600">Total Amount</div>
              <div className="text-2xl font-bold">₹{summary.all?.total?.toLocaleString("en-IN") || 0}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-gray-600">Subtotal</div>
              <div className="text-2xl font-bold">₹{summary.all?.subTotal?.toLocaleString("en-IN") || 0}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-gray-600">Discount</div>
              <div className="text-2xl font-bold">₹{summary.all?.discount?.toLocaleString("en-IN") || 0}</div>
            </div>
          </div>
        )}

        {/* Orders Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loading />
          </div>
        ) : orders.length > 0 ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableCell className="font-semibold">Order ID</TableCell>
                  <TableCell className="font-semibold">Order Date</TableCell>
                  <TableCell className="font-semibold">Subtotal</TableCell>
                  <TableCell className="font-semibold">Discount</TableCell>
                  <TableCell className="font-semibold">Total</TableCell>
                  <TableCell className="font-semibold">Status</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: any) => (
                  <TableRow key={order.orderId}>
                    <TableCell>{order.orderId}</TableCell>
                    <TableCell>
                      {new Date(order.orderDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell>₹{order.subTotal?.toLocaleString("en-IN") || 0}</TableCell>
                    <TableCell>₹{order.discount?.toLocaleString("en-IN") || 0}</TableCell>
                    <TableCell className="font-semibold">
                      ₹{order.total?.toLocaleString("en-IN") || 0}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-full px-2 py-1",
                          ORDER_STATUS_COLORS[order.status as OrderStatus] ||
                            "bg-gray-200 text-gray-900"
                        )}
                      >
                        {STATUS_LABEL[order.status as OrderStatus] || order.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t p-4">
                <div className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalItems} total)
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page >= pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border p-8 text-center text-gray-500">
            <p>No orders data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
