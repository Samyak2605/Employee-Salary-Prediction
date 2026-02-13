"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconUsers, IconSend } from "@tabler/icons-react";
import type { Template } from "@/types/messages";
import type { CustomerFilters } from "./template-preview-dialog";

interface ConfirmSendDialogProps {
  template: Template | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sending: boolean;
  onConfirm: () => void;
  customerFilters: CustomerFilters;
}

export function ConfirmSendDialog({
  template,
  open,
  onOpenChange,
  sending,
  onConfirm,
  customerFilters,
}: ConfirmSendDialogProps) {
  if (!template) return null;

  const getRecipientInfo = () => {
    if (customerFilters.sendToAll) {
      return "All customers";
    }
    const customerCount = customerFilters.customerIds.length;
    if (customerCount === 0) {
      return "No customers selected";
    }
    return `${customerCount} customer(s)`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-sm sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <IconUsers className="h-4 w-4 text-green-600 sm:h-5 sm:w-5" />
            Confirm Broadcast
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {customerFilters.sendToAll
              ? "You are about to send this template to all customers"
              : `You are about to send this template to selected customers`}
          </DialogDescription>
        </DialogHeader>

        <div className="py-3 sm:py-4 space-y-3">
          <div
            className="bg-muted flex items-center justify-between rounded-lg p-2
              sm:p-3"
          >
            <span className="text-xs sm:text-sm">Template</span>
            <span className="ml-2 truncate text-xs font-medium sm:text-sm">
              {template.name}
            </span>
          </div>
          <div
            className="bg-muted flex items-center justify-between rounded-lg p-2
              sm:p-3"
          >
            <span className="text-xs sm:text-sm">Recipients</span>
            <Badge variant={customerFilters.sendToAll ? "default" : "outline"} className="text-xs">
              {getRecipientInfo()}
            </Badge>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 sm:w-auto"
            onClick={onConfirm}
            disabled={sending}
          >
            {sending ? (
              <>
                <div
                  className="mr-2 h-4 w-4 animate-spin rounded-full border-2
                    border-white border-t-transparent"
                />
                Sending...
              </>
            ) : (
              <>
                <IconSend className="mr-2 h-4 w-4" />
                Confirm & Send
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
