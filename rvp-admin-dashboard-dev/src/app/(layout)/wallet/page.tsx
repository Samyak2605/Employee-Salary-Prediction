import { Suspense } from "react";
import WalletPage from "./components/WalletPage";
import Loading from "@/components/loading";

export default function WalletPageWrapper() {
  return (
    <Suspense fallback={<Loading />}>
      <WalletPage />
    </Suspense>
  );
}
