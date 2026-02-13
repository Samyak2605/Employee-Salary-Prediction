"use client";

import { editBanner } from "@/actions/banners";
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
import { Banner } from "@/types/banner";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { bannerSchema, BannerFormData } from "@/form-schemas/banner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner;
};

export default function EditBannerModal({ open, onOpenChange, banner }: Props) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      img: banner.img,
      status: banner.status === "ACTIVE" ? "1" : "0",
      type: banner.type as BannerFormData["type"],
      url: banner.url || "",
    },
  });

  const [preview, setPreview] = useState<string | null>(banner.img);

  useEffect(() => {
    reset({
      img: undefined,
      status: banner.status === "ACTIVE" ? "1" : "0",
      type: banner.type as BannerFormData["type"],
      url: banner.url || "",
    });
    setPreview(banner.img);
  }, [banner, reset]);

  const updateMutation = useMutation({
    mutationFn: async (data: BannerFormData) => {
      return await editBanner(banner.id, data);
    },
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res.message);
        queryClient.invalidateQueries({ queryKey: ["banners"] });
        onOpenChange(false);
      } else {
        toast.error(res.message);
      }
    },
    onError: () => toast.error("Failed to update banner"),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("img", file, { shouldValidate: true });
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setPreview(null);
    setValue("img", "", { shouldValidate: true });

    if (fileRef.current) fileRef.current.value = "";
  };

  const onSubmit: SubmitHandler<BannerFormData> = (data) => {
    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Edit Banner</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 py-4"
          noValidate
        >
          {/* Banner Image */}
          <Field data-invalid={!!errors.img}>
            <FieldLabel htmlFor="img">Banner Image</FieldLabel>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  setValue("img", file, { shouldValidate: true });
                  setPreview(URL.createObjectURL(file));
                }
              }}
              className={cn(
                `cursor-pointer rounded-lg border-2 border-dashed
                border-gray-300 p-6 text-center transition
                hover:border-blue-500`,
                errors.img && "border-red-500",
              )}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="mx-auto mb-2 h-10 w-10 text-gray-400" />
              <p className="text-sm text-gray-500">
                Drop file or click to upload
              </p>
              <Input
                ref={fileRef}
                hidden
                id="img"
                type="file"
                accept="image/*"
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

          {/* Status + Type */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field data-invalid={!!errors.status}>
              <HookFormSelect
                name="status"
                label="Status"
                control={control}
                required
                placeholder="Select Status"
                options={[
                  { value: "0", label: "Inactive" },
                  { value: "1", label: "Active" },
                ]}
              />
            </Field>

            <Field data-invalid={!!errors.type}>
              <HookFormSelect
                name="type"
                label="Type"
                control={control}
                required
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

          {/* Banner URL */}
          <Field data-invalid={!!errors.url}>
            <HookFormInput
              name="url"
              type="url"
              label="Banner Link"
              control={control}
              required
              placeholder="https://example.com"
            />
          </Field>

          {/* Footer */}
          <DialogFooter className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-800">
              {updateMutation.isPending ? "Updating..." : "Update Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
