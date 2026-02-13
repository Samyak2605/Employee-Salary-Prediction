import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { InputHTMLAttributes, useState } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";

interface HookFormPasswordInputProps<T extends FieldValues>
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  name: Path<T>;
  label: string;
  control: Control<T, unknown, unknown>;
}

export function HookFormPasswordInput<T extends FieldValues>({
  name,
  label,
  control,
  required,
  className,
  ...props
}: HookFormPasswordInputProps<T>) {
  const [showPassword, setShowPassword] = useState(false);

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

          <div className="relative">
            <Input
              {...field}
              {...props}
              type={showPassword ? "text" : "password"}
              value={field.value ?? ""}
              id={field.name}
              aria-invalid={fieldState.invalid}
              className={cn("pr-10", className)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
                
              )}
            </button>
          </div>

          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

