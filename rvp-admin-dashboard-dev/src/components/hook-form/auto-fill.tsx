import { Label } from "@/components/ui/label";
import { useEffect } from "react";
import {
  Control,
  FieldValues,
  Path,
  PathValue,
  UseFormSetValue,
  useWatch,
} from "react-hook-form";

interface HookFormAutoFillProps<T extends FieldValues> {
  label: string;
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  sourceName: Path<T>;
  targetName: Path<T>;
  link: boolean;
  onToggle: (checked: boolean) => void;
  modifySourceValue?: (value: PathValue<T, Path<T>>) => PathValue<T, Path<T>>;
}

export function HookFormAutoFill<T extends FieldValues>({
  link,
  label,
  control,
  setValue,
  onToggle,
  sourceName,
  targetName,
  modifySourceValue,
}: HookFormAutoFillProps<T>) {
  const sourceValue = useWatch({ control, name: sourceName });
  const targetValue = useWatch({ control, name: targetName });

  useEffect(() => {
    if (!link) return;

    const newValue = modifySourceValue
      ? modifySourceValue(sourceValue)
      : (sourceValue ?? ("" as PathValue<T, Path<T>>));

    if (newValue && newValue !== targetValue) {
      setValue(targetName, newValue, { shouldValidate: true });
    }
  }, [link, sourceValue, targetValue, setValue, targetName, modifySourceValue]);

  return (
    <Label
      htmlFor={label}
      className="text-muted-foreground flex items-center gap-2 text-sm"
    >
      <input
        id={label}
        type="checkbox"
        checked={link}
        onChange={(e) => onToggle(e.target.checked)}
      />
      {label}
    </Label>
  );
}
