"use client";

import { useTransition } from "react";
import { deleteCoupon } from "@/actions/coupons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

type Props = {
  coupon: any;
  open: boolean;
  onClose: () => void;
  onDeleted: () => void;
};

export default function DeleteCouponModal({
  coupon,
  open,
  onClose,
  onDeleted,
}: Props) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteCoupon(coupon.id);
      if (res.success) {
        toast.success("Coupon deleted successfully");
        onDeleted();
        onClose();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="mx-auto max-w-sm gap-0">
        <DialogHeader>
          <DialogTitle>Delete Coupon</DialogTitle>
        </DialogHeader>

        <p className="py-4 text-sm text-gray-700 sm:text-base">
          Are you sure you want to delete the coupon{" "}
          <span className="font-semibold text-gray-900">{coupon.code}</span>?
          This action cannot be undone.
        </p>

        <DialogFooter className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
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
