import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Search, History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "./helpers";
import { Notification } from "./types";

interface NotificationHistoryProps {
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  filterStatus: string;
  setFilterStatus: React.Dispatch<React.SetStateAction<string>>;
  paginatedNotifications: Notification[];
  isLoading: boolean;
}

export const NotificationHistory = ({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  paginatedNotifications,
  isLoading,
}: NotificationHistoryProps) => (
  <Card className="shadow-lg rounded-xl border">
    <CardHeader >
      <CardTitle className="flex items-center gap-2 text-lg font-semibold">
        <History className="w-6 h-6" />
        Notification History
      </CardTitle>
    </CardHeader>

    <CardContent className="px-6 py-6">
      {/* Top Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11 rounded-lg"
          />
        </div>

        {/* Filter Select */}
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-11 rounded-lg">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Sent">Sent</SelectItem>
            <SelectItem value="Failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center py-14">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
        </div>
      ) : (
        <>
          {/* Table Container */}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Message</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Send Time</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Sender</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                </tr>
              </thead>

              <tbody>
                {paginatedNotifications.map((notif: Notification) => (
                  <tr
                    key={notif.id}
                    className="border-b hover:bg-teal-50 transition-colors"
                  >
                    <td className="py-4 px-4 font-medium">{notif.title}</td>

                    <td className="py-4 px-4 max-w-sm truncate">{notif.message}</td>

                    <td className="py-4 px-4 text-sm">{notif.sendTime}</td>

                    <td className="py-4 px-4">{notif.sender}</td>

                    <td className="py-4 px-4">
                      <Badge
                        className={`px-3 py-1 rounded-full ${getStatusColor(
                          notif.status
                        )}`}
                      >
                        {notif.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </CardContent>
  </Card>
);
