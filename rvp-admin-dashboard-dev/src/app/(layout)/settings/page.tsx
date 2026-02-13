"use client";

import { updateSettings } from "@/actions/settings";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import Loading from "@/components/loading";
import { Button } from "@/components/ui/button";
import { SettingsFormType, settingsSchema } from "@/form-schemas/settings";
import { fetchSettings } from "@/lib/api/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function SettingsForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: settings,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: () => fetchSettings(),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsFormType>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      signupCreditAmount: 0,
      referralCreditAmount: 0,
      minimumOrdersForSupplierRating: 0,
      proximityRadius: 0,
      minimumOrdersForProductRating: 0,
      minimumOrderAmountForTesting: 0,
      reviewCreditPerOrder: 0,
      maxReviewCreditPerTransaction: 0,
      maxCreditPerTransaction: 0,
    },
    values: settings,
  });

  if (isLoading) return <Loading />;

  if (isError) return <div>Error fetching settings</div>;

  const onSubmit = async (data: SettingsFormType) => {
    setIsSubmitting(true);
    const result = await updateSettings(data);

    if (!result.success) {
      toast.error(result.message);
      setIsSubmitting(false);
      return;
    }

    toast.success(result.message);
    setIsSubmitting(false);
  };

  const onError = () => console.log(errors);

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onError)}
      className="mx-auto w-full space-y-8 rounded-xl"
    >
      <div
        className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3
          2xl:grid-cols-4"
      >
        <HookFormInput
          required
          name="signupCreditAmount"
          control={control}
          label="Signup Credit Amount"
          placeholder="Enter amount"
          type="number"
        />

        <HookFormInput
          required
          name="referralCreditAmount"
          control={control}
          label="Referral Credit Amount"
          placeholder="Enter amount"
          type="number"
        />

        <HookFormInput
          required
          name="minimumOrdersForSupplierRating"
          control={control}
          label="Minimum Orders for Supplier Rating"
          placeholder="Enter number"
          type="number"
        />

        <HookFormInput
          required
          name="proximityRadius"
          control={control}
          label="Proximity Radius (in km)"
          placeholder="Enter radius"
          type="number"
        />

        <HookFormInput
          required
          name="minimumOrdersForProductRating"
          control={control}
          label="Minimum Orders for Product Rating"
          placeholder="Enter number"
          type="number"
        />

        <HookFormInput
          required
          name="minimumOrderAmountForTesting"
          control={control}
          label="Minimum Order Amount for Testing"
          placeholder="Enter amount"
          type="number"
        />

        <HookFormInput
          required
          name="reviewCreditPerOrder"
          control={control}
          label="Review Credit per Order"
          placeholder="Enter amount"
          type="number"
        />

        <HookFormInput
          required
          name="maxReviewCreditPerTransaction"
          control={control}
          label="Max Review Credit per Transaction"
          placeholder="Enter amount"
          type="number"
        />

        <HookFormInput
          required
          name="maxCreditPerTransaction"
          control={control}
          label="Max Credit per Transaction"
          placeholder="Enter amount"
          type="number"
        />
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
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
          className="bg-blue-600 hover:bg-blue-900"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Updating..." : "Update Settings"}
        </Button>
      </div>
    </form>
  );
}
