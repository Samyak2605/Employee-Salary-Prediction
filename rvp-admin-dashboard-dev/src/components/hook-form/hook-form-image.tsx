"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn, resolveImageURL } from "@/lib/utils";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Button } from "../ui/button";

type HookFormImageProps<T extends FieldValues> = {
  name: Path<T>;
  label?: string;
  accept?: string;
  required?: boolean;
  multiple?: boolean;
  control: Control<T>;
  disabled?: boolean;
  gridCols?: 1 | 2 | 3 | 4 | 5;
};

export function HookFormImage<T extends FieldValues>({
  name,
  control,
  disabled,
  gridCols = 3,
  required = false,
  multiple = false,
  label = "Upload Images",
  accept = "image/webp, image/avif",
}: HookFormImageProps<T>) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Controller
      name={name}
      control={control}
      render={({
        field: { onChange, value },
        fieldState: { error, invalid },
      }) => {
        const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
          const files = Array.from(e.target.files || []);
          if (!files.length) return;

          if (multiple) {
            // Merge with existing values (handles edit case)
            const current = Array.isArray(value) ? value : [];
            onChange([...current, ...files]);
          } else {
            onChange(files[0]);
          }
        };

        const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
          e.preventDefault();

          const files = Array.from(e.dataTransfer.files || []);
          if (!files.length) return;

          if (multiple) {
            // Merge with existing values (handles edit case)
            const current = Array.isArray(value) ? value : [];
            onChange([...current, ...files]);
          } else {
            onChange(files[0]);
          }
        };

        const removeImage = (index: number) => {
          const current = Array.isArray(value) ? value : [];
          if (multiple) {
            onChange(current.filter((_, i) => i !== index));
          } else {
            onChange(undefined);
          }
        };

        return (
          <Field data-invalid={invalid}>
            {label && (
              <FieldLabel htmlFor={name} className={cn(required && "required")}>
                {label}
              </FieldLabel>
            )}

            <div
              onDrop={disabled ? undefined : handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => e.preventDefault()}
              onClick={() => !disabled && inputRef.current?.click()}
              className={cn(
                `flex h-full cursor-pointer items-center justify-center
                rounded-lg border-2 border-dashed border-gray-300 p-6
                text-center transition-colors hover:border-blue-500`,
                error &&
                  `border-destructive focus:border-destructive
                  hover:border-destructive`,
                disabled && "cursor-no-drop opacity-50 hover:border-gray-300",
              )}
            >
              <div className="pointer-events-none">
                <Upload className="mx-auto mb-2 h-12 w-12 text-gray-400" />

                <p className="mb-2 text-sm text-gray-600">
                  Drop files here or click to upload
                </p>

                <p className="text-xs text-gray-500">
                  Accepted formats: {accept}
                  <br />
                  Maxium allowed size is 500kb
                </p>
              </div>

              <Input
                hidden
                id={name}
                type="file"
                ref={inputRef}
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                onChange={handleImageUpload}
              />
            </div>

            {invalid && <FieldError errors={[error]} />}

            <Previews
              value={value}
              gridCols={gridCols}
              multiple={multiple}
              onRemove={removeImage}
            />
          </Field>
        );
      }}
    />
  );
}

const GRID_COLS_MAP = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
} as const;

function Previews({
  value,
  gridCols,
  multiple,
  onRemove,
}: {
  value: unknown;
  gridCols: 1 | 2 | 3 | 4 | 5;
  multiple: boolean;
  onRemove: (idx: number) => void;
}) {
  const { previews, objectUrls } = useMemo(() => {
      if (!value) return { previews: [], objectUrls: [] };
    if (!multiple && !Array.isArray(value)) {
      if (typeof value === "string") {
        // Existing image S3 key
        return { previews: [resolveImageURL(value)], objectUrls: [] };
      } else if (value instanceof File) {
        // New file upload - create object URL
        const objectUrl = URL.createObjectURL(value);
        return { previews: [objectUrl], objectUrls: [objectUrl] };
      }
    } else if (multiple && Array.isArray(value)) {
      const previews: string[] = [];
      const objectUrls: string[] = [];

      value.forEach((item) => {
        if (typeof item === "string") {
          // Existing image S3
          previews.push(resolveImageURL(item));
        } else if (item instanceof File) {
          // New file upload - create object URL
          const objectUrl = URL.createObjectURL(item);
          previews.push(objectUrl);
          objectUrls.push(objectUrl);
        }
      });

      return { previews, objectUrls };
    }
    return { previews: [], objectUrls: [] };
  }, [value, multiple]);

  // release the images on dialog close
  useEffect(() => {
    return () => {
      objectUrls?.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [objectUrls]);

  if (previews.length === 0) return null;

  return (
    <div className={cn("mt-4 grid gap-2", GRID_COLS_MAP[gridCols])}>
      {previews.map((preview, idx) => (
        <div key={idx} className="relative">
          <Image
            height={100}
            width={150}
            src={preview}
            alt={`Preview ${idx}`}
            className="h-24 w-full rounded object-contain"
          />

          <Button
            size="sm"
            type="button"
            variant="destructive"
            onClick={() => onRemove(idx)}
            className="absolute -top-2 -right-2 size-6 cursor-pointer
              rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
