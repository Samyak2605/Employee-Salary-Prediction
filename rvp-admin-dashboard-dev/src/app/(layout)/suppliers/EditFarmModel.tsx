"use client";

import { editSupplierFarm } from "@/actions/suppliers";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormMultiSelect } from "@/components/hook-form/hook-form-multi-select";
import { HookFormRadio } from "@/components/hook-form/hook-form-radio";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditFarmFormData,
  EditFarmFormOutput,
  editFarmSchema,
} from "@/form-schemas/supplier";
import { useZodForm } from "@/hooks/use-zod-form";
import { SupplierType } from "@/types/suppliers";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

const cattleBreeds = [
  { value: "Gir", label: "Gir" },
  { value: "Red Sindhi", label: "Red Sindhi" },
  { value: "Sahiwal", label: "Sahiwal" },
  { value: "Hallikar", label: "Hallikar" },
  { value: "Amritmahal", label: "Amritmahal" },
  { value: "Khillari", label: "Khillari" },
  { value: "Kangayam", label: "Kangayam" },
  { value: "Holstein", label: "Holstein" },
  { value: "Guernsey", label: "Guernsey" },
  { value: "Murrah", label: "Murrah" },
];

export default function EditFarmModal({
  open,
  onOpenChange,
  supplierId,
  supplierType,
  onFarmEdited,
  farmData,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplierId: number;
  supplierType: SupplierType;
  onFarmEdited: () => void;
  farmData: EditFarmFormData;
}) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useZodForm<EditFarmFormData, EditFarmFormOutput>({
    resolver: zodResolver(editFarmSchema),
    defaultValues: {
      farmName: "",
      supplierType,
      totalCattleCount: undefined,
      cattleBreeds: [],
      milkProductionCapacity: undefined,
      farmVisitSupported: undefined,
      farmVisitActive: undefined,
      status: "",
      farmVisitStartHours: "",
      farmVisitEndHours: "",
      addressType: "Home",
      address: "",
      houseNumber: "",
      floor: "",
      building: "",
      landmark: "",
      regionId: "",
      city: "",
      pincode: "",
      images: [],
    } as unknown as EditFarmFormData,
    values: {
      id: farmData.id,
      supplierType,
      images: farmData?.images ?? [],
      farmName: farmData?.farmName ?? "",
      status: farmData?.status?.toString() ?? "",
      totalCattleCount: farmData?.totalCattleCount?.toString() ?? undefined,
      cattleBreeds: farmData?.cattleBreeds ?? [],
      milkProductionCapacity:
        farmData?.milkProductionCapacity?.toString() ?? undefined,
      farmVisitSupported: farmData?.farmVisitSupported?.toString() ?? undefined,
      farmVisitActive: farmData?.farmVisitActive?.toString() ?? undefined,
      farmVisitStartHours: farmData?.farmVisitStartHours,
      farmVisitEndHours: farmData?.farmVisitEndHours,
      addressType: farmData?.addressType ?? "",
      address: farmData?.address ?? "",
      houseNumber: farmData?.houseNumber ?? "",
      floor: farmData?.floor ?? "",
      building: farmData?.building ?? "",
      landmark: farmData?.landmark ?? "",
      regionId: farmData?.regionId?.toString() ?? "",
      city: farmData?.city ?? "",
      pincode: farmData?.pincode?.toString() ?? "",
    } as unknown as EditFarmFormData,
  });

  const onSubmit = async (data: EditFarmFormData) => {
    try {
      const result = await editSupplierFarm(supplierId, farmData.id, data);

      result.success
        ? toast.success(result.message)
        : toast.error(result.message);

      onFarmEdited();
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to edit farm");
    }
  };

  const onError = () => console.log(errors);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Edit Farm Details
          </DialogTitle>

          <DialogDescription className="sr-only">
            Please fill the new details
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          className="space-y-4 py-4"
        >
          {/* Farm Images */}
          <div className="space-y-2">
            <h3 className="border-b pb-2 text-lg font-semibold">Farm Images</h3>

            <HookFormImage
              multiple
              required
              name="images"
              control={control}
              label="Upload Farm Images"
              accept="image/webp, image/avif"
            />
          </div>

          {/* Farm Details */}
          <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-semibold">
              Farm Details
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              <div className="col-span-4">
                <HookFormInput
                  required
                  name="farmName"
                  control={control}
                  label="Farm Name"
                  placeholder="Enter farm name"
                />
              </div>

              <HookFormRadio
                required
                name="status"
                label="Farm Status"
                control={control}
                options={[
                  { value: "1", label: "Active" },
                  { value: "0", label: "Inactive" },
                ]}
              />
            </div>

            {supplierType === "dairy" && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <HookFormInput
                    type="number"
                    name="totalCattleCount"
                    control={control}
                    label="Total Cattle Count"
                    placeholder="Enter total cattle count"
                  />

                  <HookFormMultiSelect
                    name="cattleBreeds"
                    control={control}
                    label="Cattle Breeds"
                    placeholder="Select Cattle Breeds"
                    options={cattleBreeds ?? []}
                  />

                  <HookFormInput
                    type="number"
                    name="milkProductionCapacity"
                    control={control}
                    label="Milk Production Capacity (L/day)"
                    placeholder="Enter milk capacity"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <HookFormRadio
                    required
                    name="farmVisitSupported"
                    label="Farm Visit Supported"
                    control={control}
                    options={[
                      { value: "1", label: "Yes" },
                      { value: "0", label: "No" },
                    ]}
                  />

                  <HookFormRadio
                    required
                    name="farmVisitActive"
                    label="Farm Visit Active"
                    control={control}
                    options={[
                      { value: "1", label: "Yes" },
                      { value: "0", label: "No" },
                    ]}
                  />

                  <HookFormInput
                    type="time"
                    name="farmVisitStartHours"
                    control={control}
                    label="Farm Visit Start Time"
                    className="bg-background appearance-none
                      [&::-webkit-calendar-picker-indicator]:hidden
                      [&::-webkit-calendar-picker-indicator]:appearance-none"
                  />

                  <HookFormInput
                    type="time"
                    name="farmVisitEndHours"
                    control={control}
                    label="Farm Visit End Time"
                    className="bg-background appearance-none
                      [&::-webkit-calendar-picker-indicator]:hidden
                      [&::-webkit-calendar-picker-indicator]:appearance-none"
                  />
                </div>
              </>
            )}
          </div>

          {/* Farm Address */}
          <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-semibold">
              Farm Address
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
              />

              <HookFormInput name="floor" control={control} label="Floor" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                name="building"
                control={control}
                label="Building"
              />

              <HookFormInput
                name="landmark"
                control={control}
                label="Landmark"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <HookFormInput
                name="regionId"
                control={control}
                label="Region ID"
              />

              <HookFormInput
                required
                name="city"
                control={control}
                label="City"
              />

              <HookFormInput
                required
                name="pincode"
                control={control}
                label="Pincode"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
