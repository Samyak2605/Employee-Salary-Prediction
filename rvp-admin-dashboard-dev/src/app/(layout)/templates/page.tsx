import { Suspense } from "react";
import MessagesPage from "./components/messages-page";
import Loading from "@/components/loading";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MessagesPage />
    </Suspense>
  );
}


