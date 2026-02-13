"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { updateProductsStatus, markProductsOutOfStock } from "@/actions/products";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProductIds: number[];
  onSuccess: () => void;
};

export function ChangeStatusModal({
  open,
  onOpenChange,
  selectedProductIds,
  onSuccess,
}: Props) {
  const [status, setStatus] = useState<string>("1");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (selectedProductIds.length === 0) {
      toast.error("No products selected");
      return;
    }

    setIsLoading(true);
    try {
      let result;
      
      // If "out_of_stock" is selected, mark products as out of stock
      if (status === "out_of_stock") {
        result = await markProductsOutOfStock(selectedProductIds);
      } else {
        // Otherwise, update the status normally
        result = await updateProductsStatus(
          selectedProductIds,
          parseInt(status, 10),
        );
      }

      if (result.success) {
        toast.success(result.message);
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Change Product Status</DialogTitle>
          <DialogDescription>
            Update status for {selectedProductIds.length} selected product(s).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              New Status
            </label>
            <RadioGroup value={status} onValueChange={setStatus} className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="1" id="status-active" />
                <Label
                  htmlFor="status-active"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  Active
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="0" id="status-inactive" />
                <Label
                  htmlFor="status-inactive"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  Inactive
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="out_of_stock" id="status-out-of-stock" />
                <Label
                  htmlFor="status-out-of-stock"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  Out of stock
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Updating..." : "Update Status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

