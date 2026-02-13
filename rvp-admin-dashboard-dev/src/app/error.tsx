"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  console.error("Admin Dashboard Error:", error);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center p-6
        text-center"
    >
      <h1 className="mb-4 text-3xl font-semibold">Something went wrong</h1>
      <p className="mb-8 text-gray-600">
        {error.message ||
          "An unexpected error occurred in the admin dashboard."}
      </p>

      <div className="flex gap-4">
        <Button
          onClick={() => reset()}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Retry
        </Button>

        <Button
          onClick={() => router.push("/dashboard")}
          className="rounded bg-gray-200 px-4 py-2 text-gray-700
            hover:bg-gray-300"
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
