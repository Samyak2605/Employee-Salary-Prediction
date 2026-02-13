"use client";

import { addBanner } from "@/actions/banners";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BannerFormData, bannerSchema } from "@/form-schemas/banner";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBannerAdded: () => void;
};

export default function AddBannerModal({
  open,
  onOpenChange,
  onBannerAdded,
}: Props) {
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      img: undefined,
      status: undefined,
      type: undefined,
      url: undefined,
    },
  });

  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Use TanStack Query mutation for adding banner
  const addBannerMutation = useMutation({
    mutationFn: async (data: BannerFormData) => {
      const result = await addBanner(data);
      return result;
    },
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message || "Banner added successfully");

      // Invalidate and refetch banners query
      queryClient.invalidateQueries({ queryKey: ["banners"] });

      // Close modal and reset form
      onOpenChange(false);
      reset();
      setPreview(null);
      onBannerAdded();
    },
    onError: (err) => {
      console.error("Submission failed:", err);
      toast.error("Failed to add banner");
    },
  });

  const handleModalClose = (isOpen: boolean) => {
    if (!isOpen) {
      // Reset form when modal closes
      reset({
        img: undefined,
        status: undefined,
        type: undefined,
        url: undefined,
      });
      setPreview(null);
    }
    onOpenChange(isOpen);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setValue("img", file, { shouldValidate: true });
      setPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: BannerFormData) => {
    addBannerMutation.mutate(data);
  };

  // Handle image change
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("img", file, { shouldValidate: true });
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setPreview(null);

    const emptyFile = new File([""], "placeholder.jpg", { type: "image/jpeg" });
    setValue("img", emptyFile, { shouldValidate: true });

    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={handleModalClose}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Add Banner</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 py-4"
          noValidate
        >
          <Field data-invalid={!!errors.img}>
            <FieldLabel htmlFor="img" className="required">
              Banner Image
            </FieldLabel>

            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => e.preventDefault()}
              className={cn(
                `cursor-pointer rounded-lg border-2 border-dashed
                border-gray-300 p-6 text-center transition-colors
                hover:border-blue-500`,
                errors.img && "border-red-500",
              )}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="mx-auto mb-2 h-10 w-10 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500">
                Drop file here or click to upload
              </p>

              <Input
                ref={fileRef}
                id="img"
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />
            </div>

            {preview && (
              <div className="relative mt-3">
                <Image
                  src={preview}
                  alt="Banner Preview"
                  width={500}
                  height={200}
                  className="h-32 w-full rounded border object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-1 right-1 rounded-full bg-red-500 p-1
                    text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {errors.img && <FieldError errors={[errors.img]} />}
          </Field>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field data-invalid={!!errors.status}>
              <HookFormSelect
                required
                name="status"
                label="Status"
                control={control}
                placeholder="Select Status"
                options={[
                  { value: "0", label: "Inactive" },
                  { value: "1", label: "Active" },
                ]}
              />
            </Field>

            <Field data-invalid={!!errors.type}>
              <HookFormSelect
                required
                name="type"
                label="Type"
                control={control}
                placeholder="Select Type"
                options={[
                  { value: "marketing", label: "Marketing" },
                  { value: "refer", label: "Refer" },
                  { value: "review", label: "Review" },
                  { value: "milk_testing", label: "Milk Testing" },
                  { value: "vacation", label: "Vacation" },
                  { value: "generic", label: "Generic" },
                ]}
              />
            </Field>
          </div>

          <HookFormInput
            required
            name="url"
            type="url"
            label="Banner Link"
            control={control}
            placeholder="https://example.com"
          />

          <DialogFooter className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="destructive"
              disabled={addBannerMutation.isPending}
              onClick={() => {
                reset();
                setPreview(null);
              }}
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={addBannerMutation.isPending}
              className="bg-blue-600 hover:bg-blue-900"
            >
              {addBannerMutation.isPending ? "Adding Banner..." : "Add Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
