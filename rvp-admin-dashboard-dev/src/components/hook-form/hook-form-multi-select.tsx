"use client";

import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/ui/multi-select";
import { cn } from "@/lib/utils";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "../ui/field";

interface Option {
  value: string;
  label: string;
}

interface HookFormMultiSelectProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<any>;
  label: string;
  placeholder?: string;
  options: Option[];
  required?: boolean;
}

export function HookFormMultiSelect<T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  options,
  required,
}: HookFormMultiSelectProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name} className={cn(required && "required")}>
            {label}
          </FieldLabel>

          <MultiSelect onValuesChange={field.onChange} values={field.value}>
            <MultiSelectTrigger className="w-full">
              <MultiSelectValue overflowBehavior="cutoff" placeholder={placeholder} />
            </MultiSelectTrigger>
            <MultiSelectContent>
              <MultiSelectGroup>
                {options.map(({ value, label }) => (
                  <MultiSelectItem key={value} value={value}>
                    {label}
                  </MultiSelectItem>
                ))}
              </MultiSelectGroup>
            </MultiSelectContent>
          </MultiSelect>

          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
