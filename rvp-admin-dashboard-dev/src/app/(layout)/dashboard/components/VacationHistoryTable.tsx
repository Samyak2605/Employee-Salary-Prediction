import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Eye, Plane } from "lucide-react";
import { useVacationHistoryData, useActiveVacationsData } from "../hooks/useDashboardData";
import { VacationHistory } from "@/types/dashboard";
import Loading from "@/components/loading";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { VacationDetailDialog } from "./VacationDetailDialog";
import AddVacationModal from "./AddVacationModal";
import { useDebouncedCallback } from "use-debounce";

const VacationHistoryTable = () => {
  const { data, isLoading } = useVacationHistoryData();
  const { data: activeVacationsCount } = useActiveVacationsData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [viewing, setViewing] = useState<VacationHistory | null>(null);
  const [loadingVacationId, setLoadingVacationId] = useState<number | null>(
    null,
  );

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearchTerm(value);
  }, 300);

  const vacations: VacationHistory[] = data ?? [];
  const [vacationList, setVacationList] =
    useState<VacationHistory[]>(vacations);

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof VacationHistory>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [openAdd, setOpenAdd] = useState(false);

  useEffect(() => {
    if (data) setVacationList(data);
  }, [data]);

  const handleSortChange = (
    key: keyof VacationHistory,
    dir: "asc" | "desc",
  ) => {
    setSortBy(key);
    setSortDir(dir);
  };

  const handleViewClick = async (vacation: VacationHistory) => {
    setLoadingVacationId(vacation.id);
    try {
      // Simulate any async operation if needed
      setViewing(vacation);
    } finally {
      setLoadingVacationId(null);
    }
  };

  const handleVacationAdded = () => {
  // Refetch the data or update state after adding a vacation
  setOpenAdd(false);
};


  // Columns configuration
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "70px" },
    { key: "name", label: "Name", sortable: true, width: "140px" },
    { key: "mobile", label: "Mobile", sortable: true, width: "130px" },
    { key: "reason", label: "Reason", sortable: false, width: "80px" },
    { key: "startDate", label: "Start Date", sortable: true, width: "130px" },
    { key: "endDate", label: "End Date", sortable: true, width: "115px" },
    { key: "status", label: "Status", sortable: false, width: "110px" },
    { key: "actions", label: "Actions", sortable: false, width: "100px" },
  ] as const;

  const filteredVacations = vacationList.filter((vacation) => {
    const customer = vacation.name ?? "";
    const mobile = vacation.mobile ?? "";
    const matchesSearch =
      customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mobile.includes(searchTerm);
    const matchesStatus =
      statusFilter === "all" || vacation.status === statusFilter;
    const matchesDate =
      !dateFilter || vacation.startDate?.startsWith(dateFilter);
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sorted data
  const sortedVacations = useMemo(() => {
    return [...filteredVacations].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      // Date sorting
      if (sortBy === "startDate" || sortBy === "endDate") {
        const aTime = new Date(A as string).getTime();
        const bTime = new Date(B as string).getTime();
        return sortDir === "asc" ? aTime - bTime : bTime - aTime;
      }

      // Number sorting
      if (typeof A === "number" && typeof B === "number") {
        return sortDir === "asc" ? A - B : B - A;
      }

      // String sorting
      return sortDir === "asc"
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A));
    });
  }, [filteredVacations, sortBy, sortDir]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      completed: "bg-green-100 text-green-800 border border-green-400",
      scheduled: "bg-purple-100 text-purple-800 border border-purple-400",
      canceled: "bg-gray-100 text-gray-800 border border-gray-400",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border border-gray-400";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderCell = (key: string, vacation: VacationHistory) => {
    switch (key) {
      case "id":
        return `${vacation.id}`;
      case "name":
        return (
          <span className="block max-w-[110px] truncate" title={vacation.name}>
            {vacation.name}
          </span>
        );
      case "mobile":
        return vacation.mobile;
      case "reason":
        return (
          <span
            className="block max-w-20 truncate"
            title={vacation.reason || "N/A"}
          >
            {vacation.reason || "N/A"}
          </span>
        );
      case "startDate":
        return formatDate(vacation.startDate);
      case "endDate":
        return formatDate(vacation.endDate);
      case "status":
        return (
          <Badge className={`${getStatusColor(vacation.status)} font-semibold`}>
            {vacation.status.toUpperCase()}
          </Badge>
        );
      case "actions":
        const isLoadingThis = loadingVacationId === vacation.id;
        return (
          <Button
            size="sm"
            className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => handleViewClick(vacation)}
            disabled={isLoadingThis}
          >
            {isLoadingThis ? (
              <>
                <svg
                  className="mr-1 h-4 w-4 animate-spin text-blue-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                view
              </>
            ) : (
              <>
                <Eye className="mr-1 h-4 w-4 text-blue-600" /> View
              </>
            )}
          </Button>
        );
      default:
        return "-";
    }
  };

  return (
    <>
      <Card className="flex h-[450px] flex-col">
        <CardHeader>
          <div
            className="flex w-full flex-col gap-3 md:flex-row md:items-center
              md:justify-between"
          >
            {/* Title */}
            <CardTitle
              className="text-xs font-semibold whitespace-nowrap sm:text-sm
                md:text-base lg:text-lg"
            >
              Vacation History
            </CardTitle>

            {/* Filters */}
            <div
              className="flex w-full flex-col gap-2 md:flex-row md:items-center
                md:justify-end"
            >
              {/* Active Vacations Today */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-md border border-gray-200">
                <Plane className="h-4 w-4 text-gray-600" />
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">Active Today</span>
                  <span className="text-sm font-semibold text-gray-700">
                    {activeVacationsCount ?? 0}
                  </span>
                </div>
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-48 lg:w-56">
                <Search
                  className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2
                    text-gray-500"
                />
                <Input
                  placeholder="Search by name or mobile..."
                  defaultValue={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="h-8 w-full pl-9 text-xs md:h-9 md:text-sm"
                />
              </div>

              {/* Date Filter */}
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-8 w-full text-xs md:h-9 md:w-32 md:text-sm lg:w-36"
              />

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  className="h-8 w-full text-xs md:h-9 md:w-28 md:text-sm
                    lg:w-32"
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                </SelectContent>
              </Select>

                 <Button
        onClick={() => setOpenAdd(true)}
        className=" text-green-600 hover:bg-green-200 border bg-background border-green-600 h-8 md:h-9 whitespace-nowrap"
      >
        + Add Vacation
      </Button>

            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex h-full flex-col items-center justify-center">
              <Loading />
            </div>
          ) : (
            <div className="relative h-full w-full overflow-x-auto">
              <table className="w-full min-w-[950px] border-collapse text-sm">
                <thead className="dark:bg-background sticky top-0 z-10 bg-white">
                  <tr>
                    <SortableTableHeader
                      columns={columns}
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSortChange={handleSortChange}
                    />
                  </tr>
                </thead>
                <tbody>
                  {sortedVacations.length > 0 ? (
                    sortedVacations.map((vacation) => (
                      <tr
                        key={vacation.id}
                        className="border-b hover:bg-gray-50
                          dark:hover:bg-gray-900"
                      >
                        {columns.map((col) => (
                          <td
                            key={col.key}
                            className="px-4 py-3 text-center"
                            style={{ width: col.width, minWidth: col.width }}
                          >
                            {renderCell(col.key, vacation)}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={columns.length}
                        className="py-8 text-center text-gray-500"
                      >
                        No vacation records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vacation Detail Dialog */}
      <VacationDetailDialog
        vacation={viewing}
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />

      <AddVacationModal
  open={openAdd}
  onOpenChange={setOpenAdd}
  onVacationAdded={handleVacationAdded}
/>


    </>
  );
};

export default VacationHistoryTable;
