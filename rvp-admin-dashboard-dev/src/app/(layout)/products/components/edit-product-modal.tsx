"use client";

import { editProduct } from "@/actions/products";
import { HookFormAutoFill } from "@/components/hook-form/auto-fill";
import { HookFormDate } from "@/components/hook-form/hook-form-date";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormCheckbox } from "@/components/hook-form/hook-form-checkbox";
import { HookFormRadio } from "@/components/hook-form/hook-form-radio";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { SaleSettings } from "../components/sale-settings";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditProductForm,
  EditProductFormOutput,
  editProductSchema,
} from "@/form-schemas/product";
import { useZodForm } from "@/hooks/use-zod-form";
import {
  fetchChildCategories,
  fetchSubCategories,
  fetchSuperCategories,
} from "@/lib/api/categories";
import { fetchCities } from "@/lib/api/location";
import { fetchSingleProduct } from "@/lib/api/products";
import { fetchSuppliers } from "@/lib/api/suppliers";
import { createSlug } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { toast } from "sonner";

export default function EditProductModal({
  open,
  productId,
  onOpenChange,
  onEdited,
}: {
  open: boolean;
  productId: number;
  onOpenChange: (open: boolean) => void;
  onEdited?: () => void;
}) {
  const { data: product, refetch } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchSingleProduct(productId),
    enabled: !!productId,
  });

  const superCategories = useQuery({
    queryKey: ["categories", "super"],
    queryFn: fetchSuperCategories,
  });

  const subCategories = useQuery({
    queryKey: ["categories", "sub"],
    queryFn: fetchSubCategories,
  });

  const childCategories = useQuery({
    queryKey: ["categories", "child"],
    queryFn: fetchChildCategories,
  });

  const suppliersResponse = useQuery({
    queryKey: ["suppliers"],
    queryFn: () => fetchSuppliers(1, 10000),
  });

  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: fetchCities,
  });

  const {
    reset,
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useZodForm<EditProductForm, EditProductFormOutput>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    resolver: zodResolver(editProductSchema),
    defaultValues: {
      name: "",
      supplier: undefined,
      status: "1",
      superCatId: undefined,
      subCatId: undefined,
      childCatId: undefined,
      shelfLife: undefined,
      attributes: {
        fatContent: undefined,
        solidsNonFat: undefined,
        water: undefined,
      },
      primaryImage: undefined,
      moreImages: [],
      slugUrl: "",
      canonicalUrl: "",
      description: "",
      focusKeyword: "",
      metaDescription: "",
      ogDescription: "",
      ogTitle: "",
      altName: "",
      structuredData: undefined,
      ogImage: undefined,
      canBeSubscribed: 0,
      variants: [
        {
          name: "",
          quantity: undefined,
          packOf: undefined,
          unit: undefined,
          cityId: "",
          inventoryWithBrand: 0,
          inventoryWithFarmlokal: 0,
          inventoryWithRider: 0,
          expiry: undefined,
          skuCode: "",
          shippingWeight: undefined,
          tax: undefined,
          price: undefined,
          costPrice: undefined,
          subscriptionPrice: 0,
          subscriptionCostPrice: 0,
          membersPrice: undefined,
          membersSubscriptionPrice: 0,
          discount: undefined,
          image: undefined,
        },
      ],
    },
    values: {
      name: product?.name ?? "",
      supplier: product?.supplierId?.toString() ?? undefined,
      status: product?.status?.toString() ?? undefined,
      superCatId: product?.superCatId?.toString() ?? undefined,
      subCatId: product?.subCatId?.toString() ?? undefined,
      childCatId:
        product?.childCatId === null
          ? "null"
          : (product?.childCatId?.toString() ?? undefined),
      shelfLife: product?.shelfLife ?? undefined,
      attributes: product?.attributes ?? undefined,
      primaryImage: product?.img ?? undefined,
      ogImage: product?.ogImage ?? undefined,
      moreImages: product?.moreImages ?? [],
      slugUrl: product?.slugUrl ?? "",
      ogTitle: product?.ogTitle ?? "",
      altName: product?.altName ?? "",
      canonicalUrl: product?.canonicalUrl ?? "",
      description: product?.description ?? "",
      focusKeyword: product?.focusKeywords ?? "",
      metaDescription: product?.metaDescription ?? "",
      ogDescription: product?.ogDescription ?? "",
      structuredData: product?.structureData ?? undefined,
      canBeSubscribed: product?.canBeSubscribed ? 1 : 0,
      variants: product?.variants.map((variant) => ({
        variantId: variant.variantId ?? undefined,
        name: variant.variantName ?? "",
        quantity: variant.quantity ? Number(variant.quantity) : undefined,
        packOf: variant.packOf ?? undefined,
        unit: variant.unit ?? undefined,
        cityId: variant.cityId?.toString() ?? "",
        inventoryWithBrand: variant.inventoryWithBrand ?? 0,
        inventoryWithFarmlokal: variant.inventoryWithFarmlokal ?? 0,
        inventoryWithRider: variant.inventoryWithRider ?? 0,
        expiry: variant.expiryDate ? new Date(variant.expiryDate) : undefined,
        skuCode: variant.skuCode ?? "",
        shippingWeight: variant.shippingWeight ?? undefined,
        tax: variant.tax ?? undefined,
        price: variant.price ?? undefined,
        costPrice: variant.costPrice ?? undefined,
        subscriptionPrice: variant.subscriptionPrice ?? 0,
        subscriptionCostPrice: variant.subscriptionCostPrice ?? 0,
        membershipId: variant.membershipId ?? 1,
        membersPrice: variant.membersPrice ?? undefined,
        membersSubscriptionPrice: variant.membersSubscriptionPrice ?? 0,
        discount: variant.discount ?? undefined,
        image: variant.image ?? undefined,
        sale: {
          enabled:
            variant.saleEnabled !== null &&
            variant.saleEnabled !== undefined &&
            (variant.saleEnabled === 1 || Number(variant.saleEnabled) === 1),
          type: variant.saleType ?? undefined,
          percent: variant.salePercent ? Number(variant.salePercent) : undefined,
          salePrice: variant.salePrice ? Number(variant.salePrice) : undefined,
          saleSubscriptionPrice: variant.saleSubscriptionPrice
            ? Number(variant.saleSubscriptionPrice)
            : undefined,
          startDate: variant.saleStartDate
            ? new Date(variant.saleStartDate)
            : undefined,
          endDate: variant.saleEndDate
            ? new Date(variant.saleEndDate)
            : undefined,
        },
      } as unknown as EditProductForm["variants"][number])),
    } as unknown as EditProductForm,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkSlugUrl, setLinkSlugUrl] = useState(true);
  const [linkOgTitle, setLinkOgTitle] = useState(true);
  const [linkOgDescription, setLinkOgDescription] = useState(true);
  const [linkOgImage, setLinkOgImage] = useState(true);

  // Variant price auto-fill states (keyed by variant index)
  const [linkMembersPrice, setLinkMembersPrice] = useState<
    Record<number, boolean>
  >({ 0: true });
  const [linkMembersSubPrice, setLinkMembersSubPrice] = useState<
    Record<number, boolean>
  >({ 0: true });
  const [linkSubCostPrice, setLinkSubCostPrice] = useState<
    Record<number, boolean>
  >({ 0: true });

  // Watch category values for cascading selection
  const selectedSuperCatId = useWatch({ control, name: "superCatId" });
  const selectedSubCatId = useWatch({ control, name: "subCatId" });
  const selectedChildCatId = useWatch({ control, name: "childCatId" });

  // Watch canBeSubscribed to conditionally show subscription fields
  const canBeSubscribed = useWatch({ control, name: "canBeSubscribed" });

  // Filter sub categories based on selected super category
  const filteredSubCategories = useMemo(() => {
    if (!subCategories.data) return [];
    if (!selectedSuperCatId) return subCategories.data;
    return subCategories.data.filter(
      (cat) => cat.superCategoryId?.toString() === selectedSuperCatId
    );
  }, [subCategories.data, selectedSuperCatId]);

  // Filter child categories based on selected sub category
  const filteredChildCategories = useMemo(() => {
    if (!childCategories.data) return [];
    if (!selectedSubCatId) return childCategories.data;
    return childCategories.data.filter(
      (cat) => cat.subCategoryId?.toString() === selectedSubCatId
    );
  }, [childCategories.data, selectedSubCatId]);

  // Handle super category change (top-down): reset sub and child
  const handleSuperCategoryChange = (value: string) => {
    if (value !== selectedSuperCatId) {
      setValue("subCatId", undefined);
      setValue("childCatId", undefined);
    }
  };

  // Handle sub category change (top-down/bottom-up)
  const handleSubCategoryChange = (value: string) => {
    if (!value) return;
    // Bottom-up: auto-fill super category
    const selectedSub = subCategories.data?.find(
      (cat) => cat.id.toString() === value
    );
    if (selectedSub?.superCategoryId) {
      setValue("superCatId", selectedSub.superCategoryId.toString());
    }
    // Top-down: reset child category if sub changed
    if (value !== selectedSubCatId) {
      setValue("childCatId", undefined);
    }
  };

  // Handle child category change (bottom-up): auto-fill sub and super
  const handleChildCategoryChange = (value: string) => {
    if (!value || value === "null") return;
    const selectedChild = childCategories.data?.find(
      (cat) => cat.id.toString() === value
    );
    if (selectedChild?.subCategoryId) {
      const subCatIdStr = selectedChild.subCategoryId.toString();
      setValue("subCatId", subCatIdStr);
      // Also fill super category
      const parentSub = subCategories.data?.find(
        (cat) => cat.id.toString() === subCatIdStr
      );
      if (parentSub?.superCategoryId) {
        setValue("superCatId", parentSub.superCategoryId.toString());
      }
    }
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  // Handle form submission
  const onSubmit = async (formData: EditProductFormOutput) => {
    setIsSubmitting(true);
    try {
      const result = await editProduct(productId, formData);

      if (result.success) {
        toast.success(result.message);
        reset();
        refetch();
        result.success && onEdited?.();
        onOpenChange(false);
      } else {
        // Show error message when result.success is false
        toast.error(result.message || "Failed to update product. Please try again.");
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Failed to update product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show validation errors to user
  const onError = (validationErrors: any) => {
    console.log("Form validation errors:", validationErrors || errors);
    
    // Try to get error messages from validation errors or form errors
    const errorMessages: string[] = [];
    
    // Extract error messages from validation errors
    if (validationErrors) {
      const extractErrors = (obj: any, path = ""): void => {
        Object.keys(obj).forEach((key) => {
          const currentPath = path ? `${path}.${key}` : key;
          const value = obj[key];
          
          if (value?.message) {
            errorMessages.push(`${currentPath}: ${value.message}`);
          } else if (typeof value === "object" && value !== null) {
            extractErrors(value, currentPath);
          }
        });
      };
      extractErrors(validationErrors);
    }
    
    // Fallback to form errors if no validation errors found
    if (errorMessages.length === 0) {
      const extractFormErrors = (obj: any, path = ""): void => {
        Object.keys(obj).forEach((key) => {
          const currentPath = path ? `${path}.${key}` : key;
          const value = obj[key];
          
          if (value?.message) {
            errorMessages.push(`${currentPath}: ${value.message}`);
          } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
            extractFormErrors(value, currentPath);
          }
        });
      };
      extractFormErrors(errors);
    }
    
    // Show error messages
    if (errorMessages.length > 0) {
      // Show first error, or show all if there are only a few
      if (errorMessages.length <= 3) {
        errorMessages.forEach((msg) => toast.error(msg));
      } else {
        toast.error(`${errorMessages[0]} (and ${errorMessages.length - 1} more errors)`);
      }
    } else {
      toast.error("Please fill in all required fields correctly.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Product Details
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fill all the details to add product
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          className="space-y-6 py-4"
        >
          {/* ====================== BASIC INFORMATION ====================== */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <HookFormInput
              required
              name="name"
              control={control}
              label="Product Name"
              placeholder="Product Name"
            />

            <HookFormSelect
              required
              control={control}
              name="supplier"
              label="Supplier"
              placeholder="Select Supplier"
              options={
                suppliersResponse.data?.data.suppliers?.map((sup) => ({
                  value: sup.id.toString(),
                  label: sup.name,
                })) || []
              }
            />

            <div className="flex items-center gap-6">
              <HookFormRadio
                name="status"
                label="Status"
                control={control}
                options={[
                  { label: "Active", value: "1" },
                  { label: "Inactive", value: "0" },
                ]}
              />

              <HookFormCheckbox
                name="canBeSubscribed"
                label="Can Be Subscribed"
                control={control}
              />
            </div>

            <HookFormSelect
              required
              control={control}
              name="superCatId"
              label="Super Category"
              placeholder="Select Super Category"
              options={
                superCategories.data?.map((cat) => ({
                  value: cat.id.toString(),
                  label: cat.title,
                })) || []
              }
              onValueChange={handleSuperCategoryChange}
            />

            <HookFormSelect
              required
              control={control}
              name="subCatId"
              label="Sub Category"
              placeholder="Select Sub Category"
              options={
                filteredSubCategories.map((cat) => ({
                  value: cat.id.toString(),
                  label: cat.title,
                }))
              }
              onValueChange={handleSubCategoryChange}
            />

            <HookFormSelect
              required
              control={control}
              name="childCatId"
              label="Child Category"
              placeholder="Select Child Category"
              options={[
                ...filteredChildCategories.map((cat) => ({
                  value: cat.id.toString(),
                  label: cat.title,
                })),
                { label: "Not Applicable", value: "null" },
              ]}
              onValueChange={handleChildCategoryChange}
            />
          </div>

          {/* ====================== MILK ATTRIBUTES ====================== */}
          <div
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3
              xl:grid-cols-4"
          >
            <HookFormInput
              name="shelfLife"
              label="Shelf Life"
              type="number"
              control={control}
              placeholder="eg: 2 months, 14 days, 3 years"
            />

            <HookFormInput
              name="attributes.fatContent"
              label="Fat Content (%)"
              type="number"
              control={control}
              placeholder="%"
            />

            <HookFormInput
              name="attributes.solidsNonFat"
              label="Solid Non-Fat (SNF) (%)"
              type="number"
              control={control}
              placeholder="%"
            />

            <HookFormInput
              name="attributes.water"
              label="Water (%)"
              type="number"
              control={control}
              placeholder="%"
            />
          </div>

          {/* ==================== SEO & META & IMAGES ==================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">SEO Fields</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormImage
                required
                name="primaryImage"
                label="Primary Image"
                control={control}
                accept="image/webp image/avif"
                gridCols={1}
              />

              <HookFormImage
                required
                name="ogImage"
                label="OG Image"
                control={control}
                disabled={linkOgImage}
                accept="image/webp image/avif"
                gridCols={1}
              />

              <div className="col-span-2 -mt-2 grid grid-cols-2 gap-4">
                <div className="col-start-2">
                  <HookFormAutoFill
                    label="Same as primary image"
                    control={control}
                    setValue={setValue}
                    sourceName="primaryImage"
                    targetName="ogImage"
                    link={linkOgImage}
                    onToggle={setLinkOgImage}
                  />
                </div>
              </div>

              <div className="col-span-2">
                <HookFormImage
                  multiple
                  name="moreImages"
                  control={control}
                  label="More Images"
                  accept="image/webp image/avif"
                  gridCols={4}
                />
              </div>

              <div className="space-y-2">
                <HookFormInput
                  required
                  name="slugUrl"
                  label="Slug URL"
                  control={control}
                  disabled={linkSlugUrl}
                  placeholder="/product-slug"
                />

                <HookFormAutoFill
                  label="Derived from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="name"
                  targetName="slugUrl"
                  link={linkSlugUrl}
                  onToggle={setLinkSlugUrl}
                  modifySourceValue={(value) => createSlug(value as string)}
                />
              </div>

              <div className="space-y-2">
                <HookFormInput
                  required
                  name="ogTitle"
                  label="OG Title"
                  disabled={linkOgTitle}
                  control={control}
                  placeholder="Open Graph Title"
                />

                <HookFormAutoFill
                  label="Same as product name"
                  control={control}
                  setValue={setValue}
                  sourceName="name"
                  targetName="ogTitle"
                  link={linkOgTitle}
                  onToggle={setLinkOgTitle}
                />
              </div>

              <HookFormInput
                required
                name="altName"
                label="Alt Name"
                control={control}
                placeholder="Alternative image text"
              />

              <HookFormInput
                name="canonicalUrl"
                label="Canonical URL"
                control={control}
                placeholder="https://example.com/product"
              />

              <HookFormTextarea
                required
                control={control}
                name="description"
                label="Product Descriptoin"
                placeholder="Product Description"
              />

              <HookFormTextarea
                required
                name="focusKeyword"
                label="Focus Keyword"
                control={control}
                placeholder="milk, organic milk, dairy"
              />

              <HookFormTextarea
                required
                control={control}
                name="metaDescription"
                label="Meta Descriptoin"
                placeholder="Meta Description"
              />

              <div className="space-y-2">
                <HookFormTextarea
                  required
                  control={control}
                  name="ogDescription"
                  disabled={linkOgDescription}
                  label="OG Descriptoin"
                  placeholder="OG Description"
                />

                <HookFormAutoFill
                  label="Same as meta description"
                  control={control}
                  setValue={setValue}
                  sourceName="metaDescription"
                  targetName="ogDescription"
                  link={linkOgDescription}
                  onToggle={setLinkOgDescription}
                />
              </div>

              <HookFormTextarea
                required
                name="structuredData"
                label="Structured Data (JSON-LD)"
                control={control}
                placeholder="Paste JSON-LD here"
              />
            </div>
          </div>

          {/* =========================== VARIANTS =========================== */}
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Variant</h3>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const newIndex = fields.length;
                  setLinkMembersPrice((prev) => ({ ...prev, [newIndex]: true }));
                  setLinkMembersSubPrice((prev) => ({
                    ...prev,
                    [newIndex]: true,
                  }));
                  setLinkSubCostPrice((prev) => ({ ...prev, [newIndex]: true }));
                  append({
                    name: "",
                    quantity: undefined,
                    unit: "kg",
                    packOf: undefined,
                    cityId: "",
                    inventoryWithBrand: 0,
                    inventoryWithFarmlokal: 0,
                    inventoryWithRider: 0,
                    skuCode: "",
                    shippingWeight: undefined,
                    tax: undefined,
                    expiry: undefined,
                    price: undefined,
                    costPrice: undefined,
                    subscriptionPrice: undefined,
                    subscriptionCostPrice: undefined,
                    membersPrice: undefined,
                    membersSubscriptionPrice: undefined,
                    discount: undefined,
                    image: undefined,
                    sale: {
                      enabled: false,
                      type: undefined,
                      percent: undefined,
                      salePrice: undefined,
                      saleSubscriptionPrice: undefined,
                      startDate: undefined,
                      endDate: undefined,
                    },
                  } as unknown as EditProductForm["variants"]);
                }}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add New Variant
              </Button>
            </div>

            {/* existing variant block  */}
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="space-y-6 rounded-lg border px-4 py-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Variant #{index + 1}</h4>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>

                {/* Main Layout: Left (Variant Name + Image) | Right (Other Fields) */}
                <div
                  className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5"
                >
                  {/* LEFT SIDE: Variant Name + Image */}
                  <div className="flex h-full flex-col gap-4 lg:col-span-1">
                    <HookFormInput
                      required
                      control={control}
                      placeholder="1 ltr"
                      name={`variants.${index}.name`}
                      label="Variant Name"
                    />
                    
                  </div>

                  {/* RIGHT SIDE: All Other Fields aligned under the variant name */}
                  <div className="space-y-5 lg:col-span-4">
                  <HookFormImage
                      name={`variants.${index}.image`}
                      label="Variant Image"
                      control={control}
                      accept="image/webp image/avif"
                      gridCols={1}
                    />
                    <div
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2
                        lg:grid-cols-3 xl:grid-cols-4"
                    >
                      
                      <HookFormInput
                        required
                        type="number"
                        label="Quantity"
                        control={control}
                        placeholder="Quantity"
                        name={`variants.${index}.quantity`}
                      />

                      <HookFormSelect
                        required
                        control={control}
                        name={`variants.${index}.unit`}
                        label="Unit"
                        placeholder="Unit"
                        options={[
                          "kg",
                          "gm",
                          "ltr",
                          "ml",
                          "pieces",
                          "packet",
                          "box",
                        ].map((value) => ({
                          value,
                          label: value,
                        }))}
                      />

                      <HookFormInput
                        type="number"
                        label="Pack of"
                        control={control}
                        placeholder="Pack of"
                        name={`variants.${index}.packOf`}
                      />

                      <HookFormSelect
                        required
                        control={control}
                        name={`variants.${index}.cityId`}
                        label="City"
                        placeholder="Select City"
                        options={
                          cities.data?.map((city) => ({
                            value: city.id.toString(),
                            label: city.name,
                          })) || []
                        }
                      />

                      <HookFormDate
                        name={`variants.${index}.expiry`}
                        control={control}
                        label="Expiry Date"
                      />

                      <HookFormInput
                        control={control}
                        placeholder="SKU12345"
                        name={`variants.${index}.skuCode`}
                        label="SKU Code"
                      />

                      <HookFormInput
                        control={control}
                        placeholder="e.g. 1.2"
                        name={`variants.${index}.shippingWeight`}
                        label="Shipping Weight (kg)"
                        type="number"
                      />

                      <HookFormInput
                        control={control}
                        placeholder="e.g. 5%"
                        name={`variants.${index}.tax`}
                        label="Tax (%)"
                        type="number"
                      />

                      <HookFormInput
                        required
                        control={control}
                        placeholder="0"
                        name={`variants.${index}.inventoryWithBrand`}
                        label="Inventory with Brand"
                        type="number"
                      />

                      <HookFormInput
                        required
                        control={control}
                        placeholder="0"
                        name={`variants.${index}.inventoryWithFarmlokal`}
                        label="Inventory with Farmlokal"
                        type="number"
                      />

                      <HookFormInput
                        required
                        control={control}
                        placeholder="0"
                        name={`variants.${index}.inventoryWithRider`}
                        label="Inventory with Rider"
                        type="number"
                      />
                    </div>

                    <h4 className="border-b pb-1 text-base font-semibold">
                      Price Details
                    </h4>

                    <div
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2
                        lg:grid-cols-3"
                    >
                      <HookFormInput
                        required
                        control={control}
                        placeholder="₹ 00.00"
                        name={`variants.${index}.price`}
                        label="Product Price (₹)"
                      />

                      <HookFormInput
                        required
                        control={control}
                        placeholder="₹ 00.00"
                        name={`variants.${index}.costPrice`}
                        label="Cost Price (₹)"
                      />

                      <div className="space-y-2">
                        <HookFormInput
                          required
                          control={control}
                          placeholder="₹ 00.00"
                          name={`variants.${index}.membersPrice`}
                          label="Members Price (₹)"
                          disabled={linkMembersPrice[index]}
                        />
                        <HookFormAutoFill
                          label="Same as product price"
                          control={control}
                          setValue={setValue}
                          sourceName={`variants.${index}.price`}
                          targetName={`variants.${index}.membersPrice`}
                          link={linkMembersPrice[index] ?? true}
                          onToggle={(val) =>
                            setLinkMembersPrice((prev) => ({
                              ...prev,
                              [index]: val,
                            }))
                          }
                        />
                      </div>

                      {/* Subscription fields - only show when canBeSubscribed is checked */}
                      {canBeSubscribed === 1 && (
                        <>
                          <HookFormInput
                            required
                            control={control}
                            placeholder="₹ 00.00"
                            name={`variants.${index}.subscriptionPrice`}
                            label="Product Subscription Price (₹)"
                          />

                          <div className="space-y-2">
                            <HookFormInput
                              required
                              control={control}
                              placeholder="₹ 00.00"
                              name={`variants.${index}.subscriptionCostPrice`}
                              label="Subscription Cost Price (₹)"
                              disabled={linkSubCostPrice[index]}
                            />
                            <HookFormAutoFill
                              label="Same as cost price"
                              control={control}
                              setValue={setValue}
                              sourceName={`variants.${index}.costPrice`}
                              targetName={`variants.${index}.subscriptionCostPrice`}
                              link={linkSubCostPrice[index] ?? true}
                              onToggle={(val) =>
                                setLinkSubCostPrice((prev) => ({
                                  ...prev,
                                  [index]: val,
                                }))
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <HookFormInput
                              required
                              control={control}
                              placeholder="₹ 00.00"
                              name={`variants.${index}.membersSubscriptionPrice`}
                              label="Members Subscription Price (₹)"
                              disabled={linkMembersSubPrice[index]}
                            />
                            <HookFormAutoFill
                              label="Same as subscription price"
                              control={control}
                              setValue={setValue}
                              sourceName={`variants.${index}.subscriptionPrice`}
                              targetName={`variants.${index}.membersSubscriptionPrice`}
                              link={linkMembersSubPrice[index] ?? true}
                              onToggle={(val) =>
                                setLinkMembersSubPrice((prev) => ({
                                  ...prev,
                                  [index]: val,
                                }))
                              }
                            />
                          </div>
                        </>
                      )}

                      <HookFormInput
                        required
                        control={control}
                        placeholder="₹ 00.00"
                        name={`variants.${index}.discount`}
                        label="Product Discount (#)"
                      />
                    </div>

                    {/* Sale Settings */}
                    <SaleSettings
                      variantIndex={index}
                      regularPrice={
                        watch(`variants.${index}.price` as any) || 0
                      }
                      subscriptionPrice={
                        canBeSubscribed === 1
                          ? watch(`variants.${index}.subscriptionPrice` as any) || null
                          : null
                      }
                      control={control}
                      watch={watch}
                      setValue={setValue}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ======================== ACTION BUTTONS ======================== */}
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
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-900"
            >
              {isSubmitting ? "Updating Product..." : "Update Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
