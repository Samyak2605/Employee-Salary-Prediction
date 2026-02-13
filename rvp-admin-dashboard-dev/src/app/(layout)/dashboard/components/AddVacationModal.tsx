"use client";

import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { vacationSchema, VacationFormData } from "@/form-schemas/vacation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useEffect, useMemo } from "react";
import { addVacation } from "@/actions/vacation";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVacationAdded: () => void;
};

interface NameOption {
  label: string;
  value: string;
  mobile: string;
}

export default function AddVacationModal({
  open,
  onOpenChange,
  onVacationAdded,
}: Props) {
  const queryClient = useQueryClient();

  // Fetch Subscription Orders
  const { data: subscriptionData } = useQuery({
    queryKey: ["subscriptionOrders"],
    queryFn: async () => {
      const res = await fetch("/api/orders/subscription");
      return res.json();
    },
  });

  // Build Dynamic Name Options
  const nameOptions: NameOption[] = useMemo(() => {
    const seen = new Set<string>();
    return (
      subscriptionData?.data?.orders
        ?.map((order: any) => ({
          label: order.name,
          value: order.name,
          mobile: order.mobile.trim(),
        }))
        ?.filter((option: NameOption) => {
          if (seen.has(option.value)) return false;
          seen.add(option.value);
          return true;
        }) || []
    );
  }, [subscriptionData]);

  const statusOptions = [
    { label: "Scheduled", value: "scheduled" },
    { label: "Canceled", value: "canceled" },
    { label: "Completed", value: "completed" },
  ];

  // Form Setup
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<VacationFormData>({
    resolver: zodResolver(vacationSchema),
    defaultValues: {
      name: "",
      mobile: "",
      reason: "",
      startDate: "",
      endDate: "",
      status: "scheduled",
    },
  });

  // Auto-fill Mobile When Name Changes
  const selectedName = watch("name");

  useEffect(() => {
    if (!selectedName) return;

    const found = nameOptions.find((x) => x.value === selectedName);
    if (found) {
      setValue("mobile", found.mobile, { shouldValidate: true });
    }
  }, [selectedName, nameOptions, setValue]);

  // Add Vacation Mutation
  const addVacationMutation = useMutation({
    mutationFn: async (data: VacationFormData) => await addVacation(data),
    onSuccess: (res) => {
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message || "Vacation added successfully");
      queryClient.invalidateQueries({ queryKey: ["vacations"] });

      reset();
      onOpenChange(false);
      onVacationAdded();
    },
    onError: () => toast.error("Failed to add vacation"),
  });

  const handleSubmitForm = (data: VacationFormData) => {
    addVacationMutation.mutate(data);
  };

  const handleModalClose = (isOpen: boolean) => {
    if (!isOpen) reset();
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleModalClose}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Add Vacation History
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleSubmitForm)}
          className="space-y-6 py-4"
        >
          {/* Name Select */}
          <Field data-invalid={!!errors.name}>
            <HookFormSelect
              required
              name="name"
              label="Name"
              control={control}
              placeholder="Select name"
              options={nameOptions}
            />
          </Field>

          {/* Mobile + Status */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field data-invalid={!!errors.mobile}>
              <HookFormInput
                required
                name="mobile"
                control={control}
                label="Mobile"
                placeholder="Auto-filled"
                readOnly
              />
            </Field>

            <Field data-invalid={!!errors.status}>
              <HookFormSelect
                required
                name="status"
                label="Status"
                control={control}
                placeholder="Select status"
                options={statusOptions}
              />
            </Field>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field data-invalid={!!errors.startDate}>
              <HookFormInput
                required
                type="date"
                name="startDate"
                control={control}
                label="Start Date"
              />
            </Field>

            <Field data-invalid={!!errors.endDate}>
              <HookFormInput
                required
                type="date"
                name="endDate"
                control={control}
                label="End Date"
              />
            </Field>
          </div>

          {/* Reason */}
          <Field data-invalid={!!errors.reason}>
            <HookFormInput
              required
              name="reason"
              control={control}
              label="Reason"
              placeholder="Enter reason"
            />
          </Field>

          {/* Footer */}
          <DialogFooter className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="destructive"
              disabled={addVacationMutation.isPending}
              onClick={() => reset()}
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={addVacationMutation.isPending}
              className="bg-blue-600 hover:bg-blue-900"
            >
              {addVacationMutation.isPending ? "Adding..." : "Add Vacation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}