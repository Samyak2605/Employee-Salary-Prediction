"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { History } from "lucide-react";
import { EditHistory } from "../types";
import { cn } from "@/lib/utils";

interface EditHistoryPopoverProps {
  history: EditHistory[];
  children: React.ReactNode;
}

export function EditHistoryPopover({
  history,
  children,
}: EditHistoryPopoverProps) {
  if (history.length === 0) return <>{children}</>;

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <History className="h-4 w-4" />
            <h4 className="font-semibold text-sm">Edit History</h4>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {history.map((entry, index) => (
              <div
                key={entry.id}
                className={cn(
                  "border-l-2 pl-3 pb-3",
                  index < history.length - 1 && "border-b border-border/50"
                )}
                style={{
                  borderLeftColor:
                    entry.newQuantity !== null ? "#10b981" : "#ef4444",
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1">
                    <p className="text-xs font-medium">
                      {entry.oldQuantity ?? "—"} → {entry.newQuantity ?? "—"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {entry.comment}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-muted-foreground">
                    {entry.editedBy.name} ({entry.editedBy.role})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(entry.editedAt), "dd MMM, HH:mm")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}


