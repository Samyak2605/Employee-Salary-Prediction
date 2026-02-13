"use client";

import { editSupplier } from "@/actions/suppliers";
import { HookFormAutoFill } from "@/components/hook-form/auto-fill";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormRadio } from "@/components/hook-form/hook-form-radio";
import { HookFormSelect } from "@/components/hook-form/hook-form-select";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditSupplierFormData,
  editSupplierSchema,
} from "@/form-schemas/supplier";
import { useZodForm } from "@/hooks/use-zod-form";
import { fetchSupplierById } from "@/lib/api/suppliers";
import { createSlug } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

interface EditSupplierModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplierId: number;
  onSupplierUpdated: () => void;
}

export default function EditSupplierModal({
  open,
  onOpenChange,
  supplierId,
  onSupplierUpdated,
}: EditSupplierModalProps) {
  const { data: supplier, refetch } = useQuery({
    queryKey: ["supplier", supplierId],
    queryFn: () => fetchSupplierById(supplierId),
    enabled: !!supplierId,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkSlugUrl, setLinkSlugUrl] = useState(true);
  const [linkOgTitle, setLinkOgTitle] = useState(true);
  const [linkOgDescription, setLinkOgDescription] = useState(true);
  const [linkOgImage, setLinkOgImage] = useState(true);

  const {
    reset,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useZodForm<EditSupplierFormData, EditSupplierFormData>({
    resolver: zodResolver(editSupplierSchema),
    defaultValues: {
      name: "",
      description: "",
      phone: "",
      images: [],
      status: "1",
      rating: undefined,
      verificationStatus: undefined,
      verificationComments: "",
      otherDetails: "",
      supplierType: undefined,
      businessType: undefined,
      addressType: "",
      address: "",
      houseNumber: "",
      floor: "",
      building: "",
      landmark: "",
      regionId: undefined,
      city: "",
      pincode: undefined,
      documentType: "",
      documentProof: undefined,
      // SEO Fields
      slugUrl: "",
      canonicalUrl: "",
      focusKeyword: "",
      metaDescription: "",
      ogDescription: "",
      ogTitle: "",
      altName: "",
      structuredData: undefined,
      ogImage: undefined,
    },
    values: {
      name: supplier?.name ?? "",
      description: supplier?.description ?? "",
      phone: supplier?.phone ?? "",
      images: supplier?.image
        ? [supplier?.image, ...(supplier.moreImages ?? [])]
        : [],
      status: supplier?.status?.toString() as Status,
      rating: Number(supplier?.averageRating ?? 0) ?? undefined,
      verificationStatus: supplier?.verificationStatus ?? "",
      verificationComments: supplier?.verificationComments ?? "",
      otherDetails: supplier?.otherDetails ?? "",
      supplierType: supplier?.supplierType ?? "",
      businessType: supplier?.businessType ?? "",
      addressType: supplier?.addressType ?? "",
      address: supplier?.address ?? "",
      houseNumber: supplier?.houseNumber ?? "",
      floor: supplier?.floor ?? "",
      building: supplier?.building ?? "",
      landmark: supplier?.landmark ?? "",
      regionId: Number(supplier?.regionId ?? 0) ?? undefined,
      city: supplier?.city ?? "",
      pincode: Number(supplier?.pincode ?? 0) ?? undefined,
      documentType: supplier?.documentType ?? "",
      documentProof: supplier?.documentProof ?? undefined,
      // SEO Fields
      slugUrl: supplier?.slugUrl ?? "",
      canonicalUrl: supplier?.canonicalUrl ?? "",
      focusKeyword: supplier?.focusKeywords ?? "",
      metaDescription: supplier?.metaDescription ?? "",
      ogDescription: supplier?.ogDescription ?? "",
      ogTitle: supplier?.ogTitle ?? "",
      altName: supplier?.altName ?? "",
      structuredData: supplier?.structureData ?? undefined,
      ogImage: supplier?.ogImage ?? undefined,
    } as EditSupplierFormData,
  });

  const onSubmit = async (formData: EditSupplierFormData) => {
    console.log(formData);
    setIsSubmitting(true);
    try {
      const result = await editSupplier(supplierId, formData);

      if (result.success) {
        toast.success(result.message);
        refetch();
        reset();
        onSupplierUpdated();
        onOpenChange(false);
      }
    } catch (error) {
      console.error("Error editing supplier:", error);
      toast.error("Failed to edit supplier.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onError = () => {
    console.log(errors);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Supplier Details
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          className="space-y-6 py-4"
        >
          {/* ====================== BASIC DETAILS ====================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">
              Basic Details
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <HookFormInput
                required
                name="name"
                control={control}
                label="Supplier Name"
                placeholder="Enter supplier name"
              />

              <HookFormInput
                required
                type="tel"
                name="phone"
                control={control}
                label="Supplier Phone"
                placeholder="Enter supplier phone"
              />

              <HookFormRadio
                required
                name="status"
                label="Status"
                control={control}
                options={[
                  { value: "1", label: "Active" },
                  { value: "0", label: "Inactive" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormSelect
                required
                name="supplierType"
                label="Type of Supplier"
                control={control}
                placeholder="Select Supplier Type"
                options={[
                  { value: "dairy", label: "Dairy Supplier" },
                  { value: "vegetable", label: "Vegetable and Fruit Supplier" },
                  { value: "brand", label: "Brands" },
                ]}
              />

              <HookFormSelect
                required
                name="businessType"
                label="Type of Business"
                control={control}
                placeholder="Select Business Type"
                options={[
                  { value: "local_farmer", label: "Local Farmer" },
                  { value: "local_business", label: "Local Business" },
                ]}
              />
            </div>

            <HookFormTextarea
              required
              control={control}
              name="description"
              label="Description"
              placeholder="Add a small description about the supplier"
            />
          </div>

          {/* ====================== IMAGES ====================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">
              Supplier Images
            </h3>

            <HookFormImage
              multiple
              required
              name="images"
              control={control}
              label="Upload Images"
              accept="image/webp image/avif"
            />
          </div>

          {/* ==================== SEO & META ==================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">SEO Fields</h3>
            <HookFormImage
                name="ogImage"
                label="OG Image"
                control={control}
                disabled={linkOgImage}
                accept="image/webp image/avif"
                gridCols={1}
              />

              <div className="flex items-end">
                <HookFormAutoFill
                  label="Same as first supplier image"
                  control={control}
                  setValue={setValue}
                  sourceName="images.0"
                  targetName="ogImage"
                  link={linkOgImage}
                  onToggle={setLinkOgImage}
                />
              </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="slugUrl"
                  label="Slug URL"
                  control={control}
                  disabled={linkSlugUrl}
                  placeholder="/supplier-slug"
                />

                <HookFormAutoFill
                  label="Derived from Name"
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
                  label="Same as supplier name"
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
                placeholder="https://example.com/supplier"
              />

             

              <HookFormTextarea
                required
                control={control}
                name="metaDescription"
                label="Meta Description"
                placeholder="Meta Description"
              />

              <div className="space-y-2">
                <HookFormTextarea
                  required
                  control={control}
                  name="ogDescription"
                  disabled={linkOgDescription}
                  label="OG Description"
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
                name="focusKeyword"
                label="Focus Keyword"
                control={control}
                placeholder="supplier, dairy, local farm"
              />

              <HookFormTextarea
                name="structuredData"
                label="Structured Data (JSON-LD)"
                control={control}
                placeholder="Paste JSON-LD here"
              />
            </div>
          </div>

          {/* ====================== SUPPLIER HEALTH ====================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">
              Supplier Health
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                name="rating"
                label="Average Rating"
                control={control}
                placeholder="Enter average rating"
                type="number"
              />

              <HookFormSelect
                required
                control={control}
                name="verificationStatus"
                label="Verification Status"
                placeholder="Select verification status"
                options={[
                  { value: "pending", label: "Pending" },
                  { value: "verified", label: "Verified" },
                  { value: "rejected", label: "Rejected" },
                ]}
              />

              <HookFormInput
                name="documentType"
                control={control}
                label="Document Type"
                placeholder="e.g., Aadhar, License, GST"
              />

              <HookFormTextarea
                control={control}
                name="verificationComments"
                label="Verification Comments"
                placeholder="Add verification comments"
              />
            </div>

            <HookFormImage
              name="documentProof"
              control={control}
              label="Upload Document Proof"
              accept="image/webp, image/avif"
            />
          </div>

          {/* ====================== SUPPLIER ADDRESS ====================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">
              Supplier Address
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <HookFormInput
                required
                name="addressType"
                control={control}
                label="Address Type"
                placeholder="Home / Office"
              />

              <div className="col-span-3">
                <HookFormInput
                  required
                  name="address"
                  control={control}
                  label="Address"
                  placeholder="Enter full address"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                name="houseNumber"
                control={control}
                label="House Number"
                placeholder="Enter house number"
              />

              <HookFormInput
                name="floor"
                control={control}
                label="Floor"
                placeholder="Enter floor"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                name="building"
                control={control}
                label="Building"
                placeholder="Enter building name"
              />

              <HookFormInput
                name="landmark"
                control={control}
                label="Landmark"
                placeholder="Famous nearby place"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <HookFormInput
                name="regionId"
                control={control}
                label="Region ID"
                placeholder="Enter region ID"
              />

              <HookFormInput
                required
                name="city"
                control={control}
                label="City"
                placeholder="Enter city"
              />

              <HookFormInput
                required
                name="pincode"
                control={control}
                label="Pincode"
                placeholder="Enter pincode"
              />
            </div>
          </div>

          {/* ====================== OTHER DETAILS ====================== */}
          <div className="space-y-2.5 md:space-y-4">
            <h3 className="border-b pb-2 text-xl font-semibold">
              Other Details
            </h3>

            <HookFormTextarea
              control={control}
              name="otherDetails"
              label="Additional Information"
              placeholder="Add any additional information..."
            />
          </div>

          {/* ====================== ACTION BUTTONS ====================== */}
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
              {isSubmitting ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
