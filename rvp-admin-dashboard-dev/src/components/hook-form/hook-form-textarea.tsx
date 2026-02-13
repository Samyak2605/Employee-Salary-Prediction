import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { TextareaHTMLAttributes } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Textarea } from "../ui/textarea";

interface HookFormTextareaProps<T extends FieldValues>
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: Path<T>;
  label: string;
  control: Control<T, unknown, unknown>;
}

export function HookFormTextarea<T extends FieldValues>({
  name,
  label,
  control,
  required,
  ...props
}: HookFormTextareaProps<T>) {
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

          <Textarea
            {...props}
            {...field}
            value={field.value ?? ""}
            id={field.name}
            aria-invalid={fieldState.invalid}
            style={{
              width: "100%",
              maxWidth: "100%",
              overflowX: "hidden",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              resize: "vertical",
              ...(props.style || {}),
            }}
          />

          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
