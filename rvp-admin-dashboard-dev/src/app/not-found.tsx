"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="mb-4 text-5xl font-bold">404</h1>
      <p className="mb-8 text-gray-600">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>

      <Button
        onClick={() => router.push("/dashboard")}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        Go Back to Dashboard
      </Button>
    </div>
  );
}
