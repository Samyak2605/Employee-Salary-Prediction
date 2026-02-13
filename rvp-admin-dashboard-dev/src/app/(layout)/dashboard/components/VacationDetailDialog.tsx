"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  User,
  Phone,
  FileText,
  Clock,
  CheckCircle2,
} from "lucide-react";
import type { VacationHistory } from "@/types/dashboard";

type Props = {
  vacation: VacationHistory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function VacationDetailDialog({ vacation, open, onOpenChange }: Props) {
  if (!vacation) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const calculateDuration = () => {
    if (!vacation.endDate) return "1 day";
    const start = new Date(vacation.startDate);
    const end = new Date(vacation.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return `${diffDays} ${diffDays === 1 ? "day" : "days"}`;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      approved: "bg-blue-100 text-blue-800 border-blue-400",
      completed: "bg-green-100 text-green-800 border-green-400",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-400",
      rejected: "bg-red-100 text-red-800 border-red-400",
      scheduled: "bg-purple-100 text-purple-800 border-purple-400",
      canceled: "bg-gray-100 text-gray-800 border-gray-400",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-400";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "approved":
        return <CheckCircle2 className="h-5 w-5 text-blue-600" />;
      case "scheduled":
        return <Clock className="h-5 w-5 text-purple-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Vacation Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(vacation.status)}
              <Badge
                variant="secondary"
                className={`${getStatusColor(vacation.status)} border px-4 py-2
                  text-sm font-semibold`}
              >
                {vacation.status.toUpperCase()}
              </Badge>
            </div>
            <div className="text-muted-foreground text-sm">
              ID: #{vacation.id}
            </div>
          </div>

          <Separator />

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <User className="h-5 w-5 text-emerald-600" />
              Customer Information
            </h3>
            <div
              className="grid grid-cols-1 gap-4 rounded-lg bg-gray-50 p-4
                md:grid-cols-2 dark:bg-gray-900"
            >
              <div className="space-y-1">
                <div className="text-muted-foreground text-sm">Name</div>
                <div className="text-base font-medium">{vacation.name}</div>
              </div>
              <div className="space-y-1">
                <div
                  className="text-muted-foreground flex items-center gap-1
                    text-sm"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Mobile
                </div>
                <div className="text-base font-medium">{vacation.mobile}</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Vacation Period */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Calendar className="h-5 w-5 text-emerald-600" />
              Vacation Period
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div
                className="rounded-lg border border-emerald-200 bg-emerald-50
                  p-4 dark:border-emerald-800 dark:bg-emerald-950"
              >
                <div className="text-muted-foreground mb-2 text-sm">
                  Start Date
                </div>
                <div
                  className="font-semibold text-emerald-700
                    dark:text-emerald-400"
                >
                  {formatDate(vacation.startDate)}
                </div>
              </div>
              <div
                className="rounded-lg border border-orange-200 bg-orange-50 p-4
                  dark:border-orange-800 dark:bg-orange-950"
              >
                <div className="text-muted-foreground mb-2 text-sm">
                  End Date
                </div>
                <div
                  className="font-semibold text-orange-700 dark:text-orange-400"
                >
                  {vacation.endDate ? formatDate(vacation.endDate) : "N/A"}
                </div>
              </div>
              <div
                className="rounded-lg border border-blue-200 bg-blue-50 p-4
                  dark:border-blue-800 dark:bg-blue-950"
              >
                <div className="text-muted-foreground mb-2 text-sm">
                  Duration
                </div>
                <div className="font-semibold text-blue-700 dark:text-blue-400">
                  {calculateDuration()}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Reason */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <FileText className="h-5 w-5 text-emerald-600" />
              Reason
            </h3>
            <div
              className="min-h-20 rounded-lg bg-gray-50 p-4
                dark:bg-gray-900"
            >
              <p className="text-base leading-relaxed">
                {vacation.reason || (
                  <span className="text-muted-foreground italic">
                    No reason provided
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Additional Information */}
          {vacation.vacationDates && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Additional Details</h3>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <div className="text-muted-foreground text-sm">
                        Vacation Dates
                      </div>
                      <div className="font-medium">
                        {vacation.vacationDates || "Not specified"}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-muted-foreground text-sm">
                        Is Ended
                      </div>
                      <div className="font-medium">
                        {vacation.isEnd === 1 ? (
                          <Badge
                            variant="secondary"
                            className="bg-green-100 text-green-800"
                          >
                            Yes
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-gray-100 text-gray-800"
                          >
                            No
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
