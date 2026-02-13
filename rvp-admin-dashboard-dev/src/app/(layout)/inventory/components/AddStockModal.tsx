"use client";

import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useZodForm } from "@/hooks/use-zod-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState, useEffect } from "react";
import { useWatch } from "react-hook-form";
import { AddStockForm, addStockSchema } from "@/form-schemas/inventory";

// Dummy data for products
const dummyProducts = [
  {
    id: 1,
    name: "Fresh Cow Milk",
    supplier: "Farm Fresh Dairy",
    variants: [
      { id: 101, name: "500 ml" },
      { id: 102, name: "1 ltr" },
      { id: 103, name: "2 ltr" },
    ],
  },
  {
    id: 2,
    name: "Organic Paneer",
    supplier: "Green Valley Farms",
    variants: [
      { id: 201, name: "200 gm" },
      { id: 202, name: "500 gm" },
      { id: 203, name: "1 kg" },
    ],
  },
  {
    id: 3,
    name: "Buffalo Milk",
    supplier: "Farm Fresh Dairy",
    variants: [
      { id: 301, name: "500 ml" },
      { id: 302, name: "1 ltr" },
    ],
  },
  {
    id: 4,
    name: "Fresh Curd",
    supplier: "Desi Dairy",
    variants: [
      { id: 401, name: "200 gm" },
      { id: 402, name: "400 gm" },
      { id: 403, name: "1 kg" },
      { id: 404, name: "2 kg" },
    ],
  },
  {
    id: 5,
    name: "Amul Butter",
    supplier: "Amul",
    variants: [
      { id: 501, name: "100 gm" },
      { id: 502, name: "500 gm" },
    ],
  },
  {
    id: 6,
    name: "Pure Desi Ghee",
    supplier: "Green Valley Farms",
    variants: [
      { id: 601, name: "200 ml" },
      { id: 602, name: "500 ml" },
      { id: 603, name: "1 ltr" },
      { id: 604, name: "2 ltr" },
      { id: 605, name: "5 ltr" },
    ],
  },
  {
    id: 7,
    name: "Cheese Slices",
    supplier: "Britannia",
    variants: [
      { id: 701, name: "5 slices" },
      { id: 702, name: "10 slices" },
      { id: 703, name: "20 slices" },
    ],
  },
  {
    id: 8,
    name: "Mango Lassi",
    supplier: "Amul",
    variants: [
      { id: 801, name: "200 ml" },
      { id: 802, name: "500 ml" },
    ],
  },
];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AddStockModal({ open, onOpenChange }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
  } = useZodForm<AddStockForm>({
    resolver: zodResolver(addStockSchema),
    defaultValues: {
      productId: "",
      variant: "",
      supplier: "",
      skuCode: "",
    },
  });

  // Watch productId to get selected product
  const selectedProductId = useWatch({ control, name: "productId" });

  // Get selected product
  const selectedProduct = useMemo(() => {
    return dummyProducts.find((p) => p.id.toString() === selectedProductId);
  }, [selectedProductId]);

  // Product options for dropdown
  const productOptions = useMemo(() => {
    return dummyProducts.map((product) => ({
      value: product.id.toString(),
      label: product.name,
    }));
  }, []);

  // Variant options based on selected product
  const variantOptions = useMemo(() => {
    if (!selectedProduct) return [];
    return selectedProduct.variants.map((variant) => ({
      value: variant.id.toString(),
      label: variant.name,
    }));
  }, [selectedProduct]);

  // Handle product change - reset variant and update supplier
  useEffect(() => {
    if (selectedProduct) {
      setValue("supplier", selectedProduct.supplier);
      setValue("variant", "");
    } else {
      setValue("supplier", "");
      setValue("variant", "");
    }
  }, [selectedProduct, setValue]);

  const onSubmit = async (data: AddStockForm) => {
    setIsSubmitting(true);
    console.log("Form data:", data);
    // TODO: Add actual API call to add stock
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    reset();
    onOpenChange(false);
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-xl font-semibold">Add Stock</DialogTitle>
        </DialogHeader>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="px-6 py-6 space-y-5">
            {/* Product Name & Variant - Same Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Product Name */}
              <HookFormSelect
                required
                name="productId"
                control={control}
                label="Product Name"
                placeholder="Select a product"
                options={productOptions}
              />

              {/* Variant */}
              <HookFormSelect
                required
                name="variant"
                control={control}
                label="Variant"
                placeholder={selectedProduct ? "Select variant" : "Select product first"}
                options={variantOptions}
              />
            </div>

            {/* Supplier & SKU Code - Same Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Supplier */}
              <HookFormInput
                name="supplier"
                control={control}
                label="Supplier"
                placeholder="Auto-filled from product"
                disabled
              />

              {/* SKU Code */}
              <HookFormInput
                name="skuCode"
                control={control}
                label="SKU Code (Optional)"
                placeholder="Enter SKU code"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-gray-50 dark:bg-gray-800/50">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-10 px-5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-5 bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? "Adding..." : "Add Stock"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
