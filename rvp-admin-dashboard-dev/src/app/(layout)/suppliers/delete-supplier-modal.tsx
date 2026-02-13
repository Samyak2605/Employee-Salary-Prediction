"use client";

import { deleteSupplier } from "@/actions/suppliers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Supplier } from "@/types/suppliers";
import { Dispatch, SetStateAction, useTransition } from "react";
import { toast } from "sonner";

type Props = {
  open: boolean;
  supplier: Supplier | null;     // ✅ FIXED
  onDeleted: () => void;
  onClose: Dispatch<SetStateAction<boolean>>;
};

export default function DeleteSupplierModal({
  open,
  onClose,
  supplier,
  onDeleted,
}: Props) {
  const [isPending, startTransition] = useTransition();

  if (!supplier) return null; // ✅ PREVENT CRASH

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteSupplier(supplier.id);
      if (res.success) {
        toast.success(res.message);
        onDeleted();
        onClose(false);
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="mx-auto max-w-sm gap-0">
        <DialogHeader>
          <DialogTitle>Delete Supplier</DialogTitle>
        </DialogHeader>

        <p className="py-4 text-sm text-gray-700 sm:text-base">
          Are you sure you want to delete supplier{" "}
          <span className="font-semibold text-gray-900">{supplier.name}</span>?  
          This action cannot be undone.
        </p>

        <DialogFooter className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onClose(false)}>
            Cancel
          </Button>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
