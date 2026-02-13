"use client";

import Loading from "@/components/loading";
import { Suspense } from "react";
import DeliveryManagement from "./components/delivery-management-page";

export default function DeliveryManagementPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DeliveryManagement />
    </Suspense>
  );
}

