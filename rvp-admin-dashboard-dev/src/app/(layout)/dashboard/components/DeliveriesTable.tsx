"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeliveriesData } from "../hooks/useDashboardData";
import { Search, Eye, Pencil } from "lucide-react";
import Loading from "@/components/loading";
import type { Delivery } from "@/types/dashboard";
import type { OrderStatus } from "@/types/order";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { ViewOrderDialog } from "@/app/(layout)/orders/components/view-order-dialog";
import { EditOrderDialog } from "@/app/(layout)/orders/components/edit-order-dialog";
import {
  changeNormalOrderStatus,
  changeSubscriptionOrderStatus,
} from "@/actions/order";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  ORDER_STATUS_COLORS,
  STATUS_LABEL,
} from "../../orders/components/status-badge";

const DeliveriesTable = () => {
  const { data, isLoading, refetch } = useDeliveriesData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deliveryList, setDeliveryList] = useState<Delivery[]>(data ?? []);
  const [viewing, setViewing] = useState<any | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<any | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loadingOrderId, setLoadingOrderId] = useState<number | null>(null);

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof Delivery>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (data) setDeliveryList(data);
  }, [data]);

  const handleSortChange = (key: keyof Delivery, dir: "asc" | "desc") => {
    setSortBy(key);
    setSortDir(dir);
  };

  const fetchOrderDetails = async (delivery: Delivery) => {
    setLoadingOrderId(delivery.id); // Start loading
    try {
      const endpoint =
        delivery.type === "normal"
          ? `/api/orders/normal/${delivery.id}`
          : `/api/orders/subscription/${delivery.id}`;

      const response = await fetch(endpoint);
      const result = await response.json();

      if (result.success && result.data?.[0]) {
        const orderData = result.data[0];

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
        const transformedOrder = {
          id: orderData.id,
          type: delivery.type,
          status: orderData.status as OrderStatus,
          customer: {
            name: orderData.name,
            mobile: orderData.mobile,
            address: orderData.address || "",
          },
          total: Number(orderData.orderTotal) || 0,
          orderDate: orderData.orderDate,
          deliveryDate: orderData.deliveryDate,
          nextDeliveryDate: orderData.nextDeliveryDate,
          deliveryDates: orderData.deliveryDates || [],
          deliveries: parsedDeliveries,
          deliveryCount: orderData.deliveryCount,
          items:
            orderData.products?.map((product: any) => ({
              id: product.id,
              name: (product.productTitle && product.productTitle !== "undefined" && product.productTitle.trim() !== "") 
                ? product.productTitle 
                : "Unknown Product",
              qty: product.productQuantity,
              unitPrice: product.productPrice,
              discount: product.productDiscount || 0,
              img: product.productImg,
              preferredTiming: product.preferredTiming || "MORNING",
            })) || [],
          deliveryCharges: orderData.deliveryCharges || 0,
          couponDiscount: orderData.couponDiscount || 0,
          paymentMethod: orderData.paymentMethod,
          transactionId: orderData.transactionId,
          comments: orderData.commentReject || orderData.comments,
        };

        setViewing(transformedOrder);
      } else {
        toast.error("Failed to fetch order details");
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      toast.error("Error loading order details");
    } finally {
      setLoadingOrderId(null); // Stop loading
    }
  };

  const handleViewClick = (delivery: Delivery) => {
    fetchOrderDetails(delivery);
  };

  const columns = [
    { key: "id", label: "Id", sortable: true, width: "80px" },
    { key: "name", label: "Name", sortable: true, width: "160px" },
    { key: "mobile", label: "Mobile", sortable: true, width: "130px" },
    { key: "orderTotal", label: "Order Total", sortable: true, width: "140px" },
    {
      key: "deliveryDate",
      label: "Delivery Date",
      sortable: true,
      width: "150px",
    },
    { key: "type", label: "Type", sortable: true, width: "120px" },
    { key: "status", label: "Status", sortable: false, width: "110px" },
    { key: "actions", label: "Actions", sortable: false, width: "140px" },
  ] as const;

  const filteredDeliveries = deliveryList.filter((delivery) => {
    const customer = delivery?.name?.toLowerCase?.() ?? "";
    const mobile = delivery?.mobile ?? "";
    const status = delivery?.status ?? "";

    const matchesSearch =
      customer.includes(searchTerm.toLowerCase()) ||
      mobile.includes(searchTerm);

    // For "Upcoming Deliveries", exclude completed by default unless explicitly filtered
    const isCompleted = status === "completed";
    const excludeCompleted = statusFilter === "all";
    
    if (excludeCompleted && isCompleted) {
      return false;
    }

    const matchesStatus = statusFilter === "all" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Sorted data
  const sortedDeliveries = useMemo(() => {
    return [...filteredDeliveries].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      // Date sorting
      if (sortBy === "deliveryDate") {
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
  }, [filteredDeliveries, sortBy, sortDir]);

  const handleEditClick = (delivery: Delivery) => {
    // Convert delivery to order format for the modal
    const orderData = {
      id: delivery.id,
      status: delivery.status as OrderStatus,
      customer: {
        name: delivery.name,
        mobile: delivery.mobile,
        address: delivery.address || "",
      },
      total: Number(delivery.orderTotal) || 0,
      orderDate: delivery.orderDate,
      deliveryDate: delivery.deliveryDate,
      type: delivery.type,
    };
    setSelectedDelivery(orderData);
    setEditModalOpen(true);
  };

  const handleSave = async (status: OrderStatus, reason?: string) => {
    if (!selectedDelivery) return;

    try {
      let result;
      if (selectedDelivery.type === "normal") {
        result = await changeNormalOrderStatus(
          selectedDelivery.id,
          status,
          reason ?? "",
        );
      } else {
        result = await changeSubscriptionOrderStatus(
          selectedDelivery.id,
          status,
          reason ?? "",
        );
      }

      if (result.success) {
        toast.success("Delivery status updated successfully!");
        
        // Show email status in toast
        if (result.emailStatus) {
          if (result.emailStatus.success) {
            toast.success(result.emailStatus.message, { duration: 4000 });
          } else {
            toast.error(result.emailStatus.message, { duration: 5000 });
          }
        }
      } else {
        toast.error(result.message || "Failed to update delivery status.");
      }
      
      refetch();
      setEditModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update delivery status.");
    }
  };

  const renderCell = (key: string, d: Delivery) => {
    switch (key) {
      case "id":
        return d.id;
      case "name":
        return d.name || "null";
      case "mobile":
        return d.mobile || "null";
      case "orderTotal":
        return `₹${(Number(d.orderTotal) || 0).toLocaleString("en-IN")}`;
      case "deliveryDate":
        return new Date(d.deliveryDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      case "type":
        return d.type;
      case "status":
        return (
          <Badge
            variant="secondary"
            className={cn(
              "rounded-full px-2 py-1",
              ORDER_STATUS_COLORS[d.status],
            )}
          >
            {STATUS_LABEL[d.status]}
          </Badge>
        );
      case "actions":
        const isLoadingThis = loadingOrderId === d.id;
        return (
          <div className="flex justify-center gap-2">
            <Button
              size="sm"
              className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => handleViewClick(d)}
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
                  view
                </>
              ) : (
                <>
                  <Eye className="mr-1 h-4 w-4 text-blue-600" /> View
                </>
              )}
            </Button>
            <button
              onClick={() => handleEditClick(d)}
              className="rounded-full p-2 text-blue-600 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoadingThis}
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        );
      default:
        return "-";
    }
  };

  return (
    <>
      <Card className="flex h-[450px] flex-col">
        <CardHeader >
  <div
    className="
      flex flex-col gap-3
      md:flex-row md:items-center md:justify-between
      w-full
    "
  >
    {/* Title */}
    <CardTitle
   className="
        font-semibold
        text-xs sm:text-sm md:text-base lg:text-lg
        whitespace-nowrap
      "
    >
      Upcoming Deliveries
    </CardTitle>

    {/* Filters */}
    <div
      className="
        flex w-full flex-col gap-2
        md:flex-row md:items-center md:justify-end
      "
    >
      {/* Search Input */}
      <div className="relative w-full md:w-48 lg:w-56">
        <Search
          className="
            absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2
            text-gray-500
          "
        />
        <Input
          placeholder="Search by name or mobile..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="
            w-full pl-9
            text-xs md:text-sm
            h-8 md:h-9
          "
        />
      </div>

      {/* Status Filter */}
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger
          className="
            w-full md:w-28 lg:w-32
            text-xs md:text-sm
            h-8 md:h-9
          "
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="delivered">Delivered</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
          <SelectItem value="processing">Processing</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</CardHeader>


        <CardContent className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex h-full flex-col items-center justify-center">
              <Loading />
            </div>
          ) : (
            <div className="relative h-full w-full overflow-x-auto">
              <table className="w-full min-w-[950px] border-collapse text-sm">
                <thead
                  className="dark:bg-background sticky top-0 z-10 bg-white
                    shadow-sm"
                >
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
                  {sortedDeliveries.length > 0 ? (
                    sortedDeliveries.map((delivery, index) => (
                      <tr
                        key={`${delivery.id}-${index}`}
                        className="border-b hover:bg-gray-50
                          dark:hover:bg-gray-900"
                      >
                        {columns.map((col) => (
                          <td
                            key={col.key}
                            className="px-4 py-3 text-center"
                            style={{ width: col.width, minWidth: col.width }}
                          >
                            {renderCell(col.key, delivery)}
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
                        No deliveries found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      {/* View Order Dialog */}
      {viewing && (
        <ViewOrderDialog
          order={viewing}
          open={!!viewing}
          onOpenChange={(open) => !open && setViewing(null)}
        />
      )}
      {/* Edit Order Dialog */}
     
      <EditOrderDialog
  orderId={selectedDelivery?.id ?? null}
  orderType={selectedDelivery?.type}  
  open={editModalOpen}
  currentStatus={selectedDelivery?.status}
  onOpenChange={setEditModalOpen}
  onSave={handleSave}
/>

    </>
  );
};

export default DeliveriesTable;
