import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { InputHTMLAttributes } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";

interface HookFormInputProps<T extends FieldValues>
  extends InputHTMLAttributes<HTMLInputElement> {
  name: Path<T>;
  label: string;
  control: Control<T, unknown, unknown>;
}

export function HookFormInput<T extends FieldValues>({
  name,
  label,
  control,
  required,
  ...props
}: HookFormInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel
            htmlFor={field.name}
            className={cn(required && "required")}
          >
            {label}
          </FieldLabel>

          <Input
            {...field}
            {...props}
            value={field.value ?? ""}
            id={field.name}
            aria-invalid={fieldState.invalid}
          />

          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
