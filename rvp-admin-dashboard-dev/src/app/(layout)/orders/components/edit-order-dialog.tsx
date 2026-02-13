"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { STATUS_LABEL, STATUS_ORDER } from "./status-badge";
import type { OrderStatus, OrderType } from "@/types/order";

type Props = {
  orderId: number | null;
  open: boolean;
  currentStatus?: OrderStatus;
  orderType: OrderType;
  currentDeliveryDate?: string;
  onOpenChange: (open: boolean) => void;
  onSave: (status: OrderStatus, reason?: string, deliveryDate?: string) => Promise<void>;
};

export function EditOrderDialog({
  orderId,
  currentStatus,
  orderType,
  currentDeliveryDate,
  open,
  onOpenChange,
  onSave,
}: Props) {
  const [value, setValue] = React.useState<OrderStatus | undefined>(
    currentStatus,
  );
  const [reason, setReason] = React.useState("");
  const [deliveryDate, setDeliveryDate] = React.useState("");
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    setValue(currentStatus);
    setReason("");
    // Format date for input (YYYY-MM-DD)
    if (currentDeliveryDate) {
      const date = new Date(currentDeliveryDate);
      const formatted = date.toISOString().split('T')[0];
      setDeliveryDate(formatted);
    } else {
      setDeliveryDate("");
    }
  }, [currentStatus, currentDeliveryDate]);

  // Check if reason is required for cancelled/failed status
  const isReasonRequired = value === "cancelled" || value === "failed";

  // Disable save if no status or missing reason when required
  const isSaveDisabled = !value || (isReasonRequired && !reason.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Order Status</DialogTitle>
          <DialogDescription>
            {orderId
              ? `Change order status of order with ID ${orderId}.`
              : "Select a new status."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Select status */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status <span className="text-red-500">*</span>
            </label>
            <Select
              value={value}
              onValueChange={(v) => setValue(v as OrderStatus)}
            >
              <SelectTrigger aria-label="Select status">
                <SelectValue placeholder="Choose status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_ORDER.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reason input - Always visible, required only for cancelled/failed */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Reason{" "}
              {isReasonRequired && <span className="text-red-500">*</span>}
              {!isReasonRequired && (
                <span className="ml-1 text-xs text-gray-400">(Optional)</span>
              )}
            </label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                isReasonRequired
                  ? "Enter reason for cancellation or failure"
                  : "Enter reason (optional)"
              }
              className={
                isReasonRequired && !reason.trim() ? "border-red-300" : ""
              }
            />
            {isReasonRequired && !reason.trim() && (
              <p className="mt-1 text-xs text-red-500">
                Reason is required for cancelled or failed orders
              </p>
            )}
          </div>

          {/* Delivery Date - Only for normal orders */}
          {orderType === "normal" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Delivery Date
              </label>
              <Input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>

          {/* Confirm step */}
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger asChild>
              <Button disabled={isSaveDisabled}>Save</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm order update</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {orderId && (
                      <>
                        <p>
                          Are you sure you want to update order #{orderId}?
                        </p>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>
                            Status: <span className="font-medium">{value ? STATUS_LABEL[value] : ""}</span>
                          </li>
                          {reason.trim() && (
                            <li>
                              Reason: <span className="font-medium">{reason.trim()}</span>
                            </li>
                          )}
                          {orderType === "normal" && deliveryDate && (
                            <li>
                              Delivery Date: <span className="font-medium">
                                {new Date(deliveryDate).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </li>
                          )}
                        </ul>
                      </>
                    )}
                    {!orderId && <p>Are you sure you want to save these changes?</p>}
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={async () => {
                    if (!value) return;
                    // Pass reason and delivery date to backend
                    await onSave(
                      value,
                      reason.trim() || undefined,
                      orderType === "normal" ? deliveryDate || undefined : undefined
                    );
                    onOpenChange(false);
                  }}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
