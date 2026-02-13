"use client";

import { Field, FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { cn } from "@/lib/utils";

interface HookFormCheckboxProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T, unknown, unknown>;
  label: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function HookFormCheckbox<T extends FieldValues>({
  name,
  control,
  label,
  description,
  required,
  disabled,
  className,
}: HookFormCheckboxProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <div className="flex items-center gap-2">
            <Checkbox
              id={name}
              checked={field.value === 1 || field.value === true}
              onCheckedChange={(checked) => field.onChange(checked ? 1 : 0)}
              disabled={disabled}
              aria-invalid={fieldState.invalid}
            />
            <Label
              htmlFor={name}
              className={cn(
                "cursor-pointer select-none",
                required && "required",
                disabled && "cursor-not-allowed opacity-50"
              )}
            >
              {label}
            </Label>
          </div>
          {description && (
            <p className="text-muted-foreground mt-1 text-sm">{description}</p>
          )}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

