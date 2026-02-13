"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Eye, Pencil } from "lucide-react";
import { ViewOrderDialog } from "./view-order-dialog";
import { EditOrderDialog } from "./edit-order-dialog";
import {
  changeNormalOrderStatus,
  changeSubscriptionOrderStatus,
} from "@/actions/order";
import { toast } from "sonner";
import Loading from "@/components/loading";
import type {
  Order,
  OrderStatus,
  OrderType,
  SortKey,
  SortDir,
  FetchOrdersResponse,
} from "../../../../types/order";
import { ORDER_STATUS_COLORS, STATUS_LABEL } from "./status-badge";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { fetchOrderById, transformApiOrderToFrontend } from "@/lib/api/order";

type Props = {
  type: OrderType;
  orders: Order[];
  refetch: (
    options?: RefetchOptions | undefined,
  ) => Promise<QueryObserverResult<FetchOrdersResponse, Error>>;
  isLoading: boolean;
  page: number;
  totalPages: number;
  status: OrderStatus | "all";
  search: string;
  onPageChange: (page: number) => void;
  onStatusChange: (status: OrderStatus | "all") => void;
  sortBy: SortKey;
  sortDir: SortDir;
  onSortChange: (key: SortKey, dir: SortDir) => void;
};

export function OrderTable({
  type,
  orders,
  isLoading,
  refetch,
  sortBy,
  sortDir,
  onSortChange,
}: Props) {
  const [viewing, setViewing] = React.useState<Order | null>(null);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [open, setOpen] = React.useState(false);
  const [loadingOrderId, setLoadingOrderId] = React.useState<number | null>(null);

  const handleViewClick = async (order: Order) => {
    setLoadingOrderId(order.id);
    try {
      // Fetch full order details from API to ensure we have all product information
      const response = await fetchOrderById(order.id, type);
      
      if (response.success && response.data?.[0]) {
        const orderData = response.data[0];
        
        // Parse deliveries from database - handle both string JSON and array
        let deliveriesData: any[] = [];
        const rawDeliveries = orderData.delveries || orderData.deliveries;
        
        if (rawDeliveries) {
          if (typeof rawDeliveries === 'string') {
            try {
              deliveriesData = JSON.parse(rawDeliveries);
            } catch (e) {
              console.error("Error parsing deliveries JSON:", e);
              deliveriesData = [];
            }
          } else if (Array.isArray(rawDeliveries)) {
            deliveriesData = rawDeliveries;
          }
        }
        
        // Transform deliveries array to match OrderDelivery format
        const parsedDeliveries = deliveriesData.map((d: any) => {
          // Extract deliveryDate from various possible field names
          const deliveryDate = d.deliveryDate || d.date || d.delivery_date || null;
          
          return {
            status: d.status || "pending",
            updatedAt: d.updatedAt || d.updated_at || null,
            date: deliveryDate,
          };
        }).filter((d) => d.date !== null && d.date !== undefined); // Filter out entries without dates

        // Transform the API response to match Order type expected by ViewOrderDialog
        const transformedOrder = transformApiOrderToFrontend(
          {
            ...orderData,
            deliveries: parsedDeliveries,
          },
          type,
        );

        setViewing(transformedOrder);
      } else {
        // Fallback to using order from table if API fails
        setViewing(order);
        toast.error("Failed to fetch complete order details");
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      // Fallback to using order from table
      setViewing(order);
      toast.error("Error loading order details");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleEditClick = (order: Order) => {
    setSelectedOrder(order);
    setOpen(true);
  };

  const handleSave = async (status: OrderStatus, reason?: string, deliveryDate?: string) => {
    if (!selectedOrder) return;

    try {
      let result;
      if (type === "normal") {
        result = await changeNormalOrderStatus(selectedOrder.id, status, reason ?? "", deliveryDate);
      } else {
        result = await changeSubscriptionOrderStatus(
          selectedOrder.id,
          status,
          reason ?? "",
        );
      }

      if (result.success) {
        toast.success("Order updated successfully!");
        
        // Show email status in toast
        if (result.emailStatus) {
          if (result.emailStatus.success) {
            toast.success(result.emailStatus.message, { duration: 4000 });
          } else {
            toast.error(result.emailStatus.message, { duration: 5000 });
          }
        }
      } else {
        toast.error(result.message || "Failed to update order.");
      }
      
      refetch();
      setOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update order.");
    }
  };

  // Columns with fixed widths
  const columns = [
    { key: "id", label: "Id", sortable: true, width: "80px" },
    { key: "name", label: "Customer", sortable: true, width: "160px" },
    { key: "mobile", label: "Mobile", sortable: true, width: "130px" },
    { key: "address", label: "Address", sortable: false, width: "240px" },
    { key: "orderTotal", label: "Order Total", sortable: true, width: "140px" },
    { key: "orderDate", label: "Order Date", sortable: true, width: "150px" },
    {
      key: "deliveryDate",
      label: type === "normal" ? "Delivery Date" : "Next Delivery",
      sortable: true,
      width: "150px",
    },
    { key: "status", label: "Status", sortable: false, width: "110px" },
    { key: "actions", label: "Actions", sortable: false, width: "140px" },
  ] as const;

  // Rendering cell content
  const renderCell = (key: string, o: Order) => {
    switch (key) {
      case "id":
        return o.id;

      case "name":
        return o.customer.name;

      case "mobile":
        return (
          o.customer.mobile ?? (
            <span className="text-muted-foreground">null</span>
          )
        );

      case "address":
        return (
          <span className="block max-w-60 truncate">
            {o.customer?.address ?? "Not provided"}
          </span>
        );

      case "orderTotal":
        return `₹${o.total.toLocaleString("en-IN")}`;

      case "orderDate":
        return new Date(o.orderDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

      case "deliveryDate":
        return new Date(
          o.deliveryDate ?? o.nextDeliveryDate ?? o.orderDate,
        ).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

      case "status":
        return (
          <Badge
            variant="secondary"
            className={cn(
              "rounded-full px-2 py-1",
              ORDER_STATUS_COLORS[o.status],
            )}
          >
            {STATUS_LABEL[o.status]}
          </Badge>
        );

      case "actions":
        const isLoadingThis = loadingOrderId === o.id;
        return (
          <div className="flex justify-center gap-2">
            <Button
              size="sm"
              className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleViewClick(o)}
              disabled={isLoadingThis}
            >
              {isLoadingThis ? (
                <>
                  <svg className="mr-1 h-4 w-4 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  View
                </>
              ) : (
                <>
                  <Eye className="mr-1 h-4 w-4 text-blue-600" /> View
                </>
              )}
            </Button>

            <button
              onClick={() => handleEditClick(o)}
              className="rounded-full p-2 text-blue-600 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoadingThis}
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-md border">
        <Table className="min-w-[800px]">
          <TableHeader>
            <TableRow>
              <SortableTableHeader
                columns={columns}
                sortBy={sortBy}
                sortDir={sortDir}
                onSortChange={onSortChange}
              />
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} className="py-20 text-center">
                  <div
                    className="flex flex-col items-center justify-center gap-3"
                  >
                    <Loading />
                  </div>
                </TableCell>
              </TableRow>
            ) : orders.length > 0 ? (
              orders.map((o) => (
                <TableRow key={o.id}>
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      style={{ width: col.width, minWidth: col.width }}
                      className="px-4 py-3  text-center align-middle"
                    >
                      {renderCell(col.key, o)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="py-8 text-center text-gray-500 dark:text-gray-400"
                >
                  No orders found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ViewOrderDialog
        order={viewing}
        open={!!viewing}
        onOpenChange={(v) => !v && setViewing(null)}
      />

      <EditOrderDialog
        orderId={selectedOrder?.id ?? null}
        open={open}
        currentStatus={selectedOrder?.status}
        orderType={type}
        currentDeliveryDate={selectedOrder?.deliveryDate}
        onOpenChange={setOpen}
        onSave={handleSave}
      />
    </div>
  );
}