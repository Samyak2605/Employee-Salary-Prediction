"use client";

import { useState, useMemo } from "react";
import { format, addDays, isSameDay, parseISO } from "date-fns";
import { Customer, DeliveryQuantity, EditHistory, UserRole } from "../types";
import { EditModal } from "./edit-modal";
import { EditHistoryPopover } from "./edit-history-popover";
import { cn } from "@/lib/utils";
import { Pencil } from "lucide-react";

interface DeliverySpreadsheetProps {
  customers: Customer[];
  deliveries: DeliveryQuantity[];
  editHistory: EditHistory[];
  dateRange: { start: Date; end: Date };
  userRole: UserRole;
  onEdit: (
    customerId: string,
    date: string,
    newQuantity: number | null,
    comment: string
  ) => void;
}

export function DeliverySpreadsheet({
  customers,
  deliveries,
  editHistory,
  dateRange,
  userRole,
  onEdit,
}: DeliverySpreadsheetProps) {
  const [editingCell, setEditingCell] = useState<{
    customerId: string;
    date: string;
  } | null>(null);

  const canEdit = userRole === "Admin" || userRole === "Ops Manager";

  // Generate date columns
  const dateColumns = useMemo(() => {
    const dates: Date[] = [];
    let currentDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }

    return dates;
  }, [dateRange]);

  // Create a map for quick delivery lookup
  const deliveryMap = useMemo(() => {
    const map = new Map<string, DeliveryQuantity>();
    deliveries.forEach((delivery) => {
      const key = `${delivery.customerId}-${delivery.date}`;
      map.set(key, delivery);
    });
    return map;
  }, [deliveries]);

  // Create a map for edit history lookup
  const historyMap = useMemo(() => {
    const map = new Map<string, EditHistory[]>();
    editHistory.forEach((entry) => {
      const key = `${entry.customerId}-${entry.date}`;
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(entry);
    });
    // Sort by most recent first
    map.forEach((histories) => {
      histories.sort(
        (a, b) =>
          new Date(b.editedAt).getTime() - new Date(a.editedAt).getTime()
      );
    });
    return map;
  }, [editHistory]);

  const handleCellClick = (customerId: string, date: string) => {
    if (!canEdit) return;
    setEditingCell({ customerId, date });
  };

  const handleSave = (newQuantity: number | null, comment: string) => {
    if (editingCell) {
      onEdit(editingCell.customerId, editingCell.date, newQuantity, comment);
      setEditingCell(null);
    }
  };

  const getQuantity = (customerId: string, date: string): number | null => {
    const key = `${customerId}-${date}`;
    return deliveryMap.get(key)?.quantity ?? null;
  };

  const getHistory = (customerId: string, date: string): EditHistory[] => {
    const key = `${customerId}-${date}`;
    return historyMap.get(key) ?? [];
  };

  const getCustomerName = (customerId: string): string => {
    return customers.find((c) => c.id === customerId)?.name ?? "Unknown";
  };

  return (
    <div className="w-full overflow-hidden border rounded-lg bg-card">
      {/* Horizontal Scroll Container */}
      <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-250px)] sm:max-h-[calc(100vh-300px)]">
        <div className="inline-block min-w-full">
          <table className="w-full border-collapse text-xs sm:text-sm">
            {/* Header Row */}
            <thead className="bg-muted/50 sticky top-0 z-20">
              <tr>
                {/* Sticky Customer Info Column */}
                <th className="sticky left-0 z-30 bg-background border-r border-b p-2 sm:p-3 text-left font-semibold min-w-[120px] sm:min-w-[200px]">
                  <span className="hidden sm:inline">Customer Name</span>
                  <span className="sm:hidden">Name</span>
                </th>
                <th className="sticky left-[120px] sm:left-[200px] z-30 bg-background border-r border-b p-2 sm:p-3 text-left font-semibold min-w-[80px] sm:min-w-[120px]">
                  <span className="hidden sm:inline">Customer ID</span>
                  <span className="sm:hidden">ID</span>
                </th>
                <th className="sticky left-[200px] sm:left-[320px] z-30 bg-background border-r border-b p-2 sm:p-3 text-left font-semibold min-w-[100px] sm:min-w-[150px]">
                  Society
                </th>
                <th className="sticky left-[300px] sm:left-[470px] z-30 bg-background border-r border-b p-2 sm:p-3 text-left font-semibold min-w-[80px] sm:min-w-[120px]">
                  City
                </th>
                <th className="sticky left-[380px] sm:left-[590px] z-30 bg-background border-r border-b p-2 sm:p-3 text-left font-semibold min-w-[100px] sm:min-w-[130px]">
                  <span className="hidden sm:inline">Mobile</span>
                  <span className="sm:hidden">Phone</span>
                </th>
                {/* Date Columns */}
                {dateColumns.map((date) => (
                  <th
                    key={date.toISOString()}
                    className="border-b border-r p-2 sm:p-3 text-center font-semibold min-w-[90px] sm:min-w-[120px] bg-muted/50"
                  >
                    <div className="flex flex-col">
                      <span>{format(date, "dd MMM")}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground font-normal">
                        {format(date, "EEE")}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  {/* Sticky Customer Info Cells */}
                  <td className="sticky left-0 z-20 bg-card border-r border-b p-2 sm:p-3">
                    <div className="truncate max-w-[120px] sm:max-w-[200px]" title={customer.name}>
                      {customer.name}
                    </div>
                  </td>
                  <td className="sticky left-[120px] sm:left-[200px] z-20 bg-card border-r border-b p-2 sm:p-3 text-muted-foreground">
                    <div className="truncate max-w-[80px] sm:max-w-[120px]" title={customer.customerId}>
                      {customer.customerId}
                    </div>
                  </td>
                  <td className="sticky left-[200px] sm:left-[320px] z-20 bg-card border-r border-b p-2 sm:p-3">
                    <div className="truncate max-w-[100px] sm:max-w-[150px]" title={customer.societyName}>
                      {customer.societyName}
                    </div>
                  </td>
                  <td className="sticky left-[300px] sm:left-[470px] z-20 bg-card border-r border-b p-2 sm:p-3">
                    <div className="truncate max-w-[80px] sm:max-w-[120px]" title={customer.city}>
                      {customer.city}
                    </div>
                  </td>
                  <td className="sticky left-[380px] sm:left-[590px] z-20 bg-card border-r border-b p-2 sm:p-3 text-muted-foreground">
                    <div className="truncate max-w-[100px] sm:max-w-[130px]" title={customer.mobileNumber}>
                      {customer.mobileNumber}
                    </div>
                  </td>
                  {/* Delivery Quantity Cells */}
                  {dateColumns.map((date) => {
                    const dateStr = format(date, "yyyy-MM-dd");
                    const quantity = getQuantity(customer.id, dateStr);
                    const history = getHistory(customer.id, dateStr);
                    const hasHistory = history.length > 0;
                    const isScheduled = quantity !== null;

                    return (
                      <td
                        key={dateStr}
                        className={cn(
                          "border-r border-b p-1 sm:p-2 text-center relative",
                          isScheduled && "bg-green-50 dark:bg-green-950/20",
                          hasHistory &&
                            "border-l-2 sm:border-l-4 border-l-blue-500 dark:border-l-blue-400"
                        )}
                      >
                        <EditHistoryPopover history={history}>
                          <button
                            type="button"
                            onClick={() => handleCellClick(customer.id, dateStr)}
                            disabled={!canEdit}
                            className={cn(
                              "w-full h-full min-h-[32px] sm:min-h-[40px] flex items-center justify-center gap-0.5 sm:gap-1 rounded transition-colors",
                              canEdit &&
                                "hover:bg-muted cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring",
                              !canEdit && "cursor-default"
                            )}
                          >
                            {quantity !== null ? (
                              <span className="font-medium text-xs sm:text-sm">{quantity}</span>
                            ) : (
                              <span className="text-muted-foreground text-xs sm:text-sm">—</span>
                            )}
                            {hasHistory && (
                              <Pencil className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-blue-500 shrink-0" />
                            )}
                          </button>
                        </EditHistoryPopover>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingCell && (
        <EditModal
          open={!!editingCell}
          onClose={() => setEditingCell(null)}
          onSave={handleSave}
          currentQuantity={getQuantity(editingCell.customerId, editingCell.date)}
          customerName={getCustomerName(editingCell.customerId)}
          date={format(parseISO(editingCell.date), "dd MMM yyyy")}
        />
      )}
    </div>
  );
}

