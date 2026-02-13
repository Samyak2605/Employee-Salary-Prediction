import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { cn } from "../../lib/utils";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

interface Option {
  value: string;
  label: string;
}

interface HookFormRadioProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T, unknown, unknown>;
  label: string;
  placeholder?: string;
  options: Option[];
  required?: boolean;
}

export function HookFormRadio<T extends FieldValues>({
  name,
  control,
  label,
  options,
  required,
}: HookFormRadioProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name} className={cn(required && "required")}>
            {label}
          </FieldLabel>

          <RadioGroup
            name={field.name}
            value={field.value?.toString() ?? ""}
            onValueChange={field.onChange}
            aria-invalid={fieldState.invalid}
            className="mt-1 flex"
          >
            {options.map((option) => (
              <div key={option.value} className="flex items-center gap-3">
                <RadioGroupItem
                  value={option.value}
                  id={`${name}-${option.value}`}
                  aria-invalid={fieldState.invalid}
                />
                <Label htmlFor={`${name}-${option.value}`}>
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>

          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
