"use client";

import { deleteBanner } from "@/actions/banners";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Banner } from "@/types/banner";
import { toast } from "sonner";

type Props = {
  banner: Banner;
  open: boolean;
  onClose: () => void;
};

export default function DeleteConfirmModal({ banner, open, onClose }: Props) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async () => await deleteBanner(banner.id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res.message);
        queryClient.invalidateQueries({ queryKey: ["banners"] });
        onClose();
      } else {
        toast.error(res.message);
      }
    },
    onError: () => toast.error("Failed to delete banner"),
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete Banner</DialogTitle>
        </DialogHeader>
        <p className="py-4">Are you sure you want to delete this banner?</p>
        <DialogFooter className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => deleteMutation.mutate()}>
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
