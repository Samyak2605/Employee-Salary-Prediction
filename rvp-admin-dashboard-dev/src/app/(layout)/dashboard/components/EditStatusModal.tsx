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

type Props = {
  id: number | null;
  type: "milk-test" | "farm-visit";
  open: boolean;
  currentStatus?: string;
  onOpenChange: (open: boolean) => void;
  onSave: (id: number, status: string) => Promise<void>;
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
  scheduled: "Scheduled",
};

export function EditStatusModal({
  id,
  type,
  currentStatus,
  open,
  onOpenChange,
  onSave,
}: Props) {
  const [value, setValue] = React.useState<string | undefined>(currentStatus);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    setValue(currentStatus);
  }, [currentStatus]);

  const isSaveDisabled = !value || value === currentStatus;

  const statusOptions =
    type === "milk-test"
      ? ["pending", "completed", "cancelled"]
      : ["pending", "scheduled", "completed", "cancelled"];

  const getTitle = () => {
    if (type === "milk-test") return "Update Milk Test Status";
    if (type === "farm-visit") return "Update Farm Visit Status";
    return "Update Status";
  };

  const getDescription = () => {
    if (type === "milk-test") {
      return id
        ? `Change status of milk test request #${id}.`
        : "Select a new status.";
    }
    if (type === "farm-visit") {
      return id
        ? `Change status of farm visit #${id}.`
        : "Select a new status.";
    }
    return "Select a new status.";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
          <DialogDescription>{getDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status <span className="text-red-500">*</span>
            </label>
            <Select value={value} onValueChange={(v) => setValue(v)}>
              <SelectTrigger aria-label="Select status">
                <SelectValue placeholder="Choose status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>

          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger asChild>
              <Button disabled={isSaveDisabled}>Save</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm status change</AlertDialogTitle>
                <AlertDialogDescription>
                  {id
                    ? `Are you sure you want to set ${type === "milk-test" ? "milk test request" : "farm visit"} #${id} status to "${value ? STATUS_LABELS[value] : ""}"?`
                    : `Are you sure you want to save this status?`}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={async () => {
                    if (!value || !id) return;
                    await onSave(id, value);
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
