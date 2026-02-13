"use client";

import { Button } from "@/components/ui/button";
import { IconCheck, IconX } from "@tabler/icons-react";

interface SendResult {
  success: boolean;
  totalSent: number;
  totalFailed: number;
  results: {
    phoneNumber: string;
    success: boolean;
    messageId?: string;
    error?: string;
  }[];
}

interface SendResultBannerProps {
  result: SendResult;
  onDismiss: () => void;
}

export function SendResultBanner({ result, onDismiss }: SendResultBannerProps) {
  return (
    <div className={`shrink-0 mb-2 sm:mb-4 flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg border ${
      result.totalFailed === 0 
        ? "bg-green-50 border-green-200" 
        : "bg-yellow-50 border-yellow-200"
    }`}>
      <div className={`rounded-full p-1 sm:p-1.5 shrink-0 ${
        result.totalFailed === 0 ? "bg-green-100" : "bg-yellow-100"
      }`}>
        <IconCheck className={`h-3 w-3 sm:h-4 sm:w-4 ${
          result.totalFailed === 0 ? "text-green-600" : "text-yellow-600"
        }`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs sm:text-sm font-medium ${
          result.totalFailed === 0 ? "text-green-800" : "text-yellow-800"
        }`}>
          {result.totalFailed === 0 
            ? "All templates sent successfully!" 
            : "Templates sent with some failures"}
        </p>
        <p className={`text-[10px] sm:text-xs ${
          result.totalFailed === 0 ? "text-green-600" : "text-yellow-600"
        }`}>
          ✅ {result.totalSent} sent
          {result.totalFailed > 0 && ` • ❌ ${result.totalFailed} failed`}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-5 w-5 sm:h-6 sm:w-6 shrink-0"
        onClick={onDismiss}
      >
        <IconX className="h-3 w-3 sm:h-4 sm:w-4" />
      </Button>
    </div>
  );
}

