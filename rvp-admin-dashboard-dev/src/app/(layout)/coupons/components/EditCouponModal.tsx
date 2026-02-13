"use client";

import { updateCoupon } from "@/actions/coupons";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditCouponForm,
  EditCouponFormOutput,
  editCouponSchema,
  type CouponForm,
} from "@/form-schemas/coupon";
import { useZodForm } from "@/hooks/use-zod-form";
import type { ApiCoupon } from "@/types/coupon";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { ChangeEvent, useEffect } from "react";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCouponUpdated: () => void;
  couponId: number;
};

async function fetchCoupon(id: number) {
  const response = await fetch(`/api/coupons/${id}`);
  const result = (await response.json()) as APIResponse<ApiCoupon>;
  if (!result.success) throw new Error("Failed to fetch coupon");
  return result.data;
}

export default function EditCouponModal({
  open,
  onOpenChange,
  onCouponUpdated,
  couponId,
}: Props) {
  const { data: coupon } = useQuery({
    queryKey: ["coupon", couponId],
    queryFn: () => fetchCoupon(couponId),
    enabled: !!couponId,
  });
  const form = useZodForm<EditCouponForm, EditCouponFormOutput>({
    resolver: zodResolver(editCouponSchema),
    defaultValues: {
      img: "",
      title: "",
      code: "",
      description: "",
      status: "0",
      startDate: "",
      endDate: "",
      amountType: "fixed",
      amount: "",
      minOrderAmount: "",
      maxDiscountAmount: "",
      limitPerCustomer: "",
    },
    values: {
      img: coupon?.image,
      title: coupon?.title ?? "",
      code: coupon?.code ?? "",
      description: coupon?.description ?? "",
      status: coupon?.status.toString() as "0" | "1",
      startDate: coupon?.startDate?.split("T")[0] ?? "",
      endDate: coupon?.endDate?.split("T")[0] ?? "",
      amountType: coupon?.type,
      amount: coupon?.value?.toString() ?? "",
      minOrderAmount: coupon?.minAmount?.toString() ?? "",
      maxDiscountAmount: coupon?.maxDiscount?.toString() ?? "",
      limitPerCustomer: coupon?.limitPerUser?.toString() ?? "",
    } as unknown as CouponForm,
  });

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        form.reset();
      }, 200);
    }
  }, [open, coupon, form]);

  const onSubmit = async (data: EditCouponFormOutput) => {
    if (!coupon?.id) return;

    try {
      await updateCoupon(coupon.id, data);
      toast.success("Coupon updated successfully!");
      onCouponUpdated();
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update coupon");
    }
  };

  const handleCodeChange = (e: ChangeEvent<HTMLInputElement>) => {
    form.setValue("code", e.target.value.toUpperCase(), {
      shouldValidate: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Edit Coupon</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 py-4"
          noValidate
        >
          {/* Coupon Image */}
          <HookFormImage
            name="img"
            gridCols={1}
            label="Coupon Image"
            control={form.control}
          />

          {/* Title & Code */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <HookFormInput
              control={form.control}
              name="title"
              label="Coupon Title"
              required
            />
            <HookFormInput
              control={form.control}
              name="code"
              label="Coupon Code"
              required
              onChange={handleCodeChange}
            />
          </div>

          {/* Status & Dates */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <HookFormSelect
              control={form.control}
              name="status"
              label="Status"
              options={[
                { value: "0", label: "Inactive" },
                { value: "1", label: "Active" },
              ]}
            />
            <HookFormInput
              control={form.control}
              name="startDate"
              label="Start Date"
              type="date"
            />
            <HookFormInput
              control={form.control}
              name="endDate"
              label="End Date"
              type="date"
            />
          </div>

          {/* Description */}
          <HookFormTextarea
            control={form.control}
            name="description"
            label="Description"
          />

          {/* Amount & Type */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <HookFormInput
              control={form.control}
              name="amount"
              label="Amount"
            />
            <HookFormSelect
              control={form.control}
              name="amountType"
              label="Coupon Type"
              options={[
                { value: "fixed", label: "Fixed" },
                { value: "percent", label: "Percent" },
              ]}
            />
          </div>

          {/* Limits */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <HookFormInput
              control={form.control}
              name="minOrderAmount"
              label="Min Order"
            />
            <HookFormInput
              control={form.control}
              name="maxDiscountAmount"
              label="Max Discount"
            />
            <HookFormInput
              control={form.control}
              name="limitPerCustomer"
              label="Limit per Customer"
            />
          </div>

          {/* Footer Buttons */}
          <DialogFooter className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={form.formState.isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="bg-blue-600 hover:bg-blue-900"
            >
              {form.formState.isSubmitting ? "Updating..." : "Update Coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
