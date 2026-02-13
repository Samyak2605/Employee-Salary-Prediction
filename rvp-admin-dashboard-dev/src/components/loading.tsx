import { Spinner } from "@/components/ui/spinner";

interface LoadingProps {
  message?: string;
  spinnerSize?: string;
}

export default function Loading({
  message = "Loading",
  spinnerSize = "h-10 w-10",
}: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <Spinner className={`${spinnerSize} text-black dark:text-white`} />
      <p className="text-sm text-black dark:text-white">{message}</p>
    </div>
  );
}
