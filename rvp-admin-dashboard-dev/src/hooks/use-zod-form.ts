import { useForm, UseFormProps, Control, FieldValues } from "react-hook-form";

export function useZodForm<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
>(props: UseFormProps<TFieldValues, undefined, TTransformedValues>) {
  const methods = useForm<TFieldValues, undefined, TTransformedValues>(props);

  return {
    ...methods,
    control: methods.control as unknown as Control<TFieldValues>,
  };
}
