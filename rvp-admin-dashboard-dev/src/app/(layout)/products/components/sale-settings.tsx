"use client";

import { HookFormCheckbox } from "@/components/hook-form/hook-form-checkbox";
import { HookFormDate } from "@/components/hook-form/hook-form-date";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormRadio } from "@/components/hook-form/hook-form-radio";
import { useEffect } from "react";
import {
  Control,
  FieldValues,
  Path,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";

interface SaleSettingsProps<T extends FieldValues> {
  variantIndex: number;
  regularPrice: number;
  subscriptionPrice: number | null;
  control: Control<T, unknown, unknown>;
  watch: UseFormWatch<T>;
  setValue: UseFormSetValue<T>;
}

export function SaleSettings<T extends FieldValues>({
  variantIndex,
  regularPrice,
  subscriptionPrice,
  control,
  watch,
  setValue,
}: SaleSettingsProps<T>) {

  // Watch sale fields
  const saleEnabledRaw = watch(
    `variants.${variantIndex}.sale.enabled` as Path<T>,
  );
  const saleEnabled = saleEnabledRaw === 1 || saleEnabledRaw === true;
  const saleType = watch(
    `variants.${variantIndex}.sale.type` as Path<T>,
  ) as "PRICE" | "PERCENT" | undefined;
  const salePercent = watch(
    `variants.${variantIndex}.sale.percent` as Path<T>,
  ) as number | undefined;
  const salePrice = watch(
    `variants.${variantIndex}.sale.salePrice` as Path<T>,
  ) as number | undefined;
  const saleStartDate = watch(
    `variants.${variantIndex}.sale.startDate` as Path<T>,
  ) as Date | undefined;
  const saleEndDate = watch(
    `variants.${variantIndex}.sale.endDate` as Path<T>,
  ) as Date | undefined;

  // Calculate sale price when percentage changes
  useEffect(() => {
    if (
      saleEnabled &&
      saleType === "PERCENT" &&
      salePercent !== undefined &&
      !isNaN(salePercent) &&
      salePercent >= 1 &&
      salePercent <= 90 &&
      regularPrice > 0 &&
      !isNaN(regularPrice) &&
      isFinite(regularPrice)
    ) {
      const calculatedPrice = regularPrice - (regularPrice * salePercent) / 100;
      if (calculatedPrice > 0 && isFinite(calculatedPrice)) {
        setValue(
          `variants.${variantIndex}.sale.salePrice` as Path<T>,
          Math.round(calculatedPrice * 100) / 100 as any,
          { shouldValidate: true },
        );
      }
    }
  }, [saleEnabled, saleType, salePercent, regularPrice, setValue, variantIndex]);

  // Set default end date when start date changes
  useEffect(() => {
    if (saleEnabled && saleStartDate && !saleEndDate) {
      const defaultEndDate = new Date(saleStartDate);
      defaultEndDate.setDate(defaultEndDate.getDate() + 7);
      setValue(
        `variants.${variantIndex}.sale.endDate` as Path<T>,
        defaultEndDate as any,
        { shouldValidate: true },
      );
    }
  }, [saleEnabled, saleStartDate, saleEndDate, setValue, variantIndex]);

  // Set default start date when sale is enabled
  useEffect(() => {
    if (saleEnabled && !saleStartDate) {
      setValue(
        `variants.${variantIndex}.sale.startDate` as Path<T>,
        new Date() as any,
        { shouldValidate: true },
      );
    }
  }, [saleEnabled, saleStartDate, setValue, variantIndex]);

  // Set default type when sale is enabled
  useEffect(() => {
    if (saleEnabled && !saleType) {
      setValue(
        `variants.${variantIndex}.sale.type` as Path<T>,
        "PRICE" as any,
        { shouldValidate: true },
      );
    }
  }, [saleEnabled, saleType, setValue, variantIndex]);

  // Handle enable/disable sale - clear fields when disabled
  useEffect(() => {
    if (!saleEnabled && saleEnabledRaw !== undefined) {
      // When disabled, clear all sale fields except enabled flag
      setValue(
        `variants.${variantIndex}.sale.type` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
      setValue(
        `variants.${variantIndex}.sale.percent` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
      setValue(
        `variants.${variantIndex}.sale.salePrice` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
      setValue(
        `variants.${variantIndex}.sale.saleSubscriptionPrice` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
      setValue(
        `variants.${variantIndex}.sale.startDate` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
      setValue(
        `variants.${variantIndex}.sale.endDate` as Path<T>,
        undefined as unknown as any,
        { shouldValidate: false },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saleEnabled, saleEnabledRaw]);

  // Calculate discount preview with validation
  const isValidPrice = (price: number | undefined): boolean => {
    return (
      price !== undefined &&
      !isNaN(price) &&
      isFinite(price) &&
      price > 0 &&
      price < Number.MAX_SAFE_INTEGER
    );
  };

  const isValidRegularPrice = isValidPrice(regularPrice);
  const isValidSalePrice = isValidPrice(salePrice);
  const isValidPercent =
    salePercent !== undefined &&
    !isNaN(salePercent) &&
    isFinite(salePercent) &&
    salePercent >= 1 &&
    salePercent <= 90;

  // Calculate discount preview - show whenever we have valid data
  let discountAmount = 0;
  let discountPercent = 0;
  let shouldShowDiscount = false;

  if (saleEnabled && isValidRegularPrice && regularPrice > 0) {
    if (saleType === "PERCENT" && isValidPercent) {
      // Calculate from percentage - always show if percent is valid
      discountAmount = (regularPrice * salePercent) / 100;
      discountPercent = salePercent;
      shouldShowDiscount = true;
    } else if (saleType === "PRICE" && salePrice !== undefined && salePrice !== null) {
      // Calculate from fixed price - show if sale price is valid and less than regular
      const salePriceNum = Number(salePrice);
      if (
        !isNaN(salePriceNum) &&
        isFinite(salePriceNum) &&
        salePriceNum > 0 &&
        salePriceNum < regularPrice
      ) {
        discountAmount = regularPrice - salePriceNum;
        discountPercent = Math.round((discountAmount / regularPrice) * 100);
        shouldShowDiscount = discountAmount > 0 && discountPercent > 0;
      }
    }
  }

  return (
    <div className="space-y-4">
      <h4 className="border-b pb-1 text-base font-semibold">Sale Settings</h4>

      {/* Enable Sale Checkbox */}
      <HookFormCheckbox
        name={`variants.${variantIndex}.sale.enabled` as Path<T>}
        control={control}
        label="Enable Sale"
      />

      {/* Sale Fields - Only visible when enabled */}
      {saleEnabled && (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2
            lg:grid-cols-3"
        >
          {/* Discount Type */}
          <div className="col-span-full">
            <HookFormRadio
              name={`variants.${variantIndex}.sale.type` as Path<T>}
              control={control}
              label="Discount Type"
              required
              options={[
                { label: "Fixed Sale Price", value: "PRICE" },
                { label: "Percentage Discount", value: "PERCENT" },
              ]}
            />
          </div>

          {/* Sale Percentage - Only visible when PERCENT selected */}
          {saleType === "PERCENT" && (
            <HookFormInput
              required
              type="number"
              name={`variants.${variantIndex}.sale.percent` as Path<T>}
              control={control}
              label="Sale Percentage (%)"
              placeholder="e.g. 20"
              min={1}
              max={90}
              step="0.01"
            />
          )}

          {/* Sale Price */}
          <div className="space-y-2">
            <HookFormInput
              required
              type="number"
              name={`variants.${variantIndex}.sale.salePrice` as Path<T>}
              control={control}
              label="Sale Price (₹)"
              placeholder="₹ 00.00"
              disabled={saleType === "PERCENT"}
              min={0.01}
              max={
                isValidRegularPrice && regularPrice > 0.01
                  ? regularPrice - 0.01
                  : undefined
              }
              step="0.01"
            />
            {/* Discount Preview */}
            {shouldShowDiscount && (
              <p className="text-sm text-green-600">
                You save ₹{discountAmount.toFixed(2)} ({discountPercent}%)
              </p>
            )}
          </div>

          {/* Sale Subscription Price */}
          {subscriptionPrice !== null && subscriptionPrice > 0 && (
            <HookFormInput
              type="number"
              name={
                `variants.${variantIndex}.sale.saleSubscriptionPrice` as Path<T>
              }
              control={control}
              label="Sale Subscription Price (₹)"
              placeholder="₹ 00.00 (optional)"
              min={0.01}
              max={
                subscriptionPrice !== null &&
                subscriptionPrice > 0 &&
                !isNaN(subscriptionPrice) &&
                isFinite(subscriptionPrice) &&
                subscriptionPrice > 0.01
                  ? subscriptionPrice - 0.01
                  : undefined
              }
              step="0.01"
            />
          )}

          {/* Sale Start Date */}
          <HookFormDate
            required
            name={`variants.${variantIndex}.sale.startDate` as Path<T>}
            control={control}
            label="Sale Start Date"
            fromYear={new Date(2000, 0, 1)}
          />

          {/* Sale End Date */}
          <HookFormDate
            required
            name={`variants.${variantIndex}.sale.endDate` as Path<T>}
            control={control}
            label="Sale End Date"
            fromYear={
              saleStartDate
                ? new Date(saleStartDate.getFullYear(), 0, 1)
                : new Date(2000, 0, 1)
            }
          />
        </div>
      )}
    </div>
  );
}

