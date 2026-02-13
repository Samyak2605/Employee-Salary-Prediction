"use client";
import { Suspense } from "react";
import CustomersPage from "./components/customers-page";
import Loading from "@/components/loading";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <CustomersPage />
    </Suspense>
  );
}
