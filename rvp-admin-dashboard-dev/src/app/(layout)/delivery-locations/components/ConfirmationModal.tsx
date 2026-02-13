"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import clsx from "clsx"

interface ConfirmationModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  actionType: "add" | "remove" | "verify" | "unverify"
}

const actionLabels = {
  add: "Add Suppliers",
  remove: "Remove Suppliers",
  verify: "Mark as Verified",
  unverify: "Mark as Unverified",
}

const actionDescriptions = {
  add: "Are you sure you want to add the selected suppliers?",
  remove: "Are you sure you want to remove the selected suppliers?",
  verify: "Are you sure you want to mark selected locations as verified?",
  unverify: "Are you sure you want to mark selected locations as unverified?",
}

// ⭐ Dynamic Button Color Map
const actionButtonStyles: Record<string, string> = {
  add: "bg-blue-600 hover:bg-blue-700 text-white",
  remove: "bg-red-600 hover:bg-red-700 text-white",
  verify: "bg-green-600 hover:bg-green-700 text-white",
  unverify: "bg-amber-500 hover:bg-amber-600 text-white",
}

export default function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  actionType,
}: ConfirmationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="
          max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg 
          rounded-2xl
          p-4 sm:p-6 
          shadow-xl
        "
      >
        <DialogHeader>
          <DialogTitle className="text-base sm:text-lg md:text-xl font-semibold">
            {actionLabels[actionType]}
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm sm:text-base text-muted-foreground">
          {actionDescriptions[actionType]}
        </p>

        <DialogFooter className="flex gap-2 mt-4">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="text-sm sm:text-base border border-black"
          >
            Cancel
          </Button>

          {/* ⭐ Dynamic Color Button */}
          <Button 
            onClick={onConfirm}
            className={clsx(
              "text-sm sm:text-base",
              actionButtonStyles[actionType]
            )}
          >
            {actionLabels[actionType].split(" ")[0]}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
