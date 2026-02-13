"use client";

import { Suspense } from "react";
import Loading from "@/components/loading";
import UserAccessManagement from "./components/UserAccessManagement";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <UserAccessManagement />
    </Suspense>
  );
}
