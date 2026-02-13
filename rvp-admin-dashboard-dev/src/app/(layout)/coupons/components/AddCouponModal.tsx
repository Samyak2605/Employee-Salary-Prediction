"use client";

import { addCoupon } from "@/actions/coupons";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { couponSchema, type CouponForm } from "@/form-schemas/coupon";
import { useState } from "react";

export default function AddCouponModal({
  open,
  onOpenChange,
  onCouponAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCouponAdded: () => void;
}) {
  const { control, handleSubmit, reset } = useForm<CouponForm>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      img: undefined,
      title: "",
      code: "",
      description: "",
      status: undefined,
      startDate: "",
      endDate: "",
      amountType: undefined,
      amount: "",
      minOrderAmount: "",
      maxDiscountAmount: "",
      limitPerCustomer: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: CouponForm) => {
    try {
      setIsSubmitting(true);
      data.code = data.code.toUpperCase();
      await addCoupon(data);
      onCouponAdded();
      reset();
      onOpenChange(false);
    } catch (err) {
      console.error("Error adding coupon:", err);
      alert("Failed to add coupon. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Add Coupon Details
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 py-4"
          noValidate
        >
          {/* ====================== IMAGE ====================== */}
          <div className="grid grid-cols-1 gap-4">
            <HookFormImage
              required
              name="img"
              control={control}
              label="Coupon Image"
              accept="image/webp,image/png,image/jpeg"
            />
          </div>

          {/* ====================== TITLE & CODE ====================== */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <HookFormInput
              required
              name="title"
              control={control}
              label="Coupon Title"
              placeholder="Eg. Summer Sale 50%"
            />

            <HookFormInput
              required
              name="code"
              control={control}
              label="Coupon Code"
              placeholder="Eg. SUMMER50"
            />
          </div>

          {/* ====================== STATUS & DATES ====================== */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <HookFormSelect
              required
              control={control}
              name="status"
              label="Status"
              placeholder="Select Status"
              options={[
                { value: "1", label: "Active" },
                { value: "0", label: "Inactive" },
              ]}
            />

            <HookFormInput
              required
              type="date"
              name="startDate"
              control={control}
              label="Start Date"
            />

            <HookFormInput
              required
              type="date"
              name="endDate"
              control={control}
              label="End Date"
            />
          </div>

          {/* ====================== DESCRIPTION ====================== */}
          <HookFormTextarea
            name="description"
            control={control}
            label="Coupon Description"
            placeholder="Describe the coupon details"
          />

          {/* ====================== AMOUNT & TYPE ====================== */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <HookFormInput
              required
              type="number"
              name="amount"
              control={control}
              label="Coupon Amount (Rs. / %)"
              placeholder="0.00"
            />

            <HookFormSelect
              required
              control={control}
              name="amountType"
              placeholder="Select Type"
              label="Coupon Type"
              options={[
                { value: "fixed", label: "Fixed" },
                { value: "percent", label: "Percent" },
              ]}
            />
          </div>

          {/* ====================== LIMITS ====================== */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <HookFormInput
              required
              type="number"
              name="minOrderAmount"
              control={control}
              label="Minimum Order Amount (₹)"
              placeholder="0.00"
            />

            <HookFormInput
              type="number"
              name="maxDiscountAmount"
              control={control}
              label="Maximum Discount (₹)"
              placeholder="0.00"
            />

            <HookFormInput
              type="number"
              name="limitPerCustomer"
              control={control}
              label="Limit Per User"
              placeholder="1"
            />
          </div>

          {/* ====================== ACTION BUTTONS ====================== */}
          <DialogFooter className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="destructive"
              disabled={isSubmitting}
              onClick={() => reset()}
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-800"
            >
              {isSubmitting ? "Adding Coupon..." : "Add Coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
