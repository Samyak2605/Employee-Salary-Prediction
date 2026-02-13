"use client";

import Loading from "@/components/loading";
import { Suspense } from "react";
import OrdersPageClient from "./components/orders-page";

export default function OrdersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <OrdersPageClient />
    </Suspense>
  );
}
