"use client"

import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle } from "lucide-react"

interface ControlsProps {
  showVerifiedOnly: boolean | null
  setShowVerifiedOnly: (val: boolean | null) => void
}

export default function Controls({
  showVerifiedOnly,
  setShowVerifiedOnly,
}: ControlsProps) {
  return (
    <div className="flex w-full flex-nowrap overflow-x-auto gap-2">

      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowVerifiedOnly(showVerifiedOnly === true ? null : true)}
        className={`px-2 py-1 whitespace-nowrap text-xs sm:text-sm gap-1 ${
          showVerifiedOnly === true ? "text-green-600 bg-white border-green-600" : ""
        }`}
      >
        <CheckCircle className="h-3 w-3" />
        Verified Cities
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowVerifiedOnly(showVerifiedOnly === false ? null : false)}
        className={`px-2 py-1 whitespace-nowrap text-xs sm:text-sm gap-1 ${
          showVerifiedOnly === false ? "text-green-600 bg-white border-green-600" : ""
        }`}
      >
        <XCircle className="h-3 w-3" />
        Not Verified Cities
      </Button>

    </div>
  )
}
