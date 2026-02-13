import { Suspense } from "react";
import SupplierPage from "./SupplierPage";
import Loading from "@/components/loading";

export default function OrdersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SupplierPage />
    </Suspense>
  );
}
