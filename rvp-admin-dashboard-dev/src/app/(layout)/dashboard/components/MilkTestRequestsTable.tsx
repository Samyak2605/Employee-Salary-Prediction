import { changeMilkTestingStatus } from "@/actions/dashboard";
import Loading from "@/components/loading";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MilkTestRequest } from "@/types/dashboard";
import { Pencil, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useMilkTestsData } from "../hooks/useDashboardData";
import { EditStatusModal } from "./EditStatusModal";
import { useDebouncedCallback } from "use-debounce";

const MilkTestRequestsTable = () => {
  const { data: milkTests = [], isLoading, refetch } = useMilkTestsData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedTest, setSelectedTest] = useState<MilkTestRequest | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearchTerm(value);
  }, 300);

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof MilkTestRequest>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSortChange = (
    key: keyof MilkTestRequest,
    dir: "asc" | "desc",
  ) => {
    setSortBy(key);
    setSortDir(dir);
  };

  // Columns configuration
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "80px" },
    { key: "name", label: "Customer", sortable: true, width: "150px" },
    { key: "mobile", label: "Mobile", sortable: true, width: "130px" },
    {
      key: "requestDetails",
      label: "Request Details",
      sortable: false,
      width: "200px",
    },
    {
      key: "scheduledDate",
      label: "Scheduled Date",
      sortable: true,
      width: "170px",
    },
    { key: "requestStatus", label: "Status", sortable: false, width: "80px" },
    { key: "actions", label: "Actions", sortable: false, width: "80px" },
  ] as const;

  const filteredTests = milkTests.filter((test: MilkTestRequest) => {
    const matchesSearch =
      test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.mobile.includes(searchTerm);
    const matchesStatus =
      statusFilter === "all" || test.requestStatus === statusFilter;
    const matchesDate =
      !dateFilter || test.scheduledDate.startsWith(dateFilter);
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sorted data
  const sortedTests = useMemo(() => {
    return [...filteredTests].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      // Date sorting
      if (sortBy === "scheduledDate") {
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
  }, [filteredTests, sortBy, sortDir]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      completed: "bg-green-100 text-green-800 border border-green-400",
      pending: "bg-yellow-100 text-yellow-800 border border-yellow-400",
      cancelled: "bg-red-100 text-red-800 border border-red-400",
    };
    return colors[status] || "bg-gray-100 border border-gray-400";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleEditClick = (test: MilkTestRequest) => {
    setSelectedTest(test);
    setModalOpen(true);
  };

  const handleSave = async (id: number, status: string) => {
    try {
      const result = await changeMilkTestingStatus(id, status as any);
      if (result.success) {
        toast.success(`Status updated to ${status}`);
        refetch();
      } else {
        toast.error(result.message || "Failed to update status");
      }
    } catch (error) {
      toast.error("Failed to update status");
      console.log(error);
    }
  };

  const renderCell = (key: string, test: MilkTestRequest) => {
    switch (key) {
      case "id":
        return `${test.id}`;
      case "name":
        return test.name;
      case "mobile":
        return test.mobile;
      case "requestDetails":
        return test.requestDetails
        
      case "scheduledDate":
        return formatDate(test.scheduledDate);
      case "requestStatus":
        return (
          <Badge
            className={`${getStatusColor(test.requestStatus)} font-semibold`}
          >
            {test.requestStatus.toUpperCase()}
          </Badge>
        );
      case "actions":
        return (
          <button
            onClick={() => handleEditClick(test)}
            className="rounded-full p-2 text-blue-600 hover:bg-blue-100"
            title="Change status"
          >
            <Pencil className="h-4 w-4" />
          </button>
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
    className="
      flex flex-col gap-3
      md:flex-row md:items-center md:justify-between
      w-full
    "
  >
    {/* Title */}
    <CardTitle
      className="
        font-semibold
        text-xs sm:text-sm md:text-base lg:text-lg
        whitespace-nowrap
      "
    >
      Milk Test Requests
    </CardTitle>

    {/* Filters */}
    <div
      className="
        flex w-full flex-col gap-2
        md:flex-row md:items-center md:justify-end
      "
    >
      {/* Search Input */}
      <div className="relative w-full md:w-48 lg:w-56">
        <Search
          className="
            absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2
            text-gray-500
          "
        />
        <Input
          placeholder="Search by name or mobile..."
          defaultValue={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="
            w-full pl-9
            text-xs md:text-sm
            h-8 md:h-9
          "
        />
      </div>

      {/* Date Filter */}
      <Input
        type="date"
        value={dateFilter}
        onChange={(e) => setDateFilter(e.target.value)}
        className="
          w-full md:w-32 lg:w-36
          text-xs md:text-sm
          h-8 md:h-9
        "
      />

      {/* Status Filter */}
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger
          className="
            w-full md:w-28 lg:w-32
            text-xs md:text-sm
            h-8 md:h-9
          "
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</CardHeader>




        <CardContent className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loading />
            </div>
          ) : filteredTests.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-lg font-medium">No milk test requests found</p>
            </div>
          ) : (
            <div
              className="scrollbar-thin scrollbar-thumb-gray-300
                hover:scrollbar-thumb-gray-400 relative h-full w-full
                overflow-x-auto"
            >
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
                  {sortedTests.map((test: MilkTestRequest) => (
                    <tr
                      key={test.id}
                      className="border-b hover:bg-gray-50
                        dark:hover:bg-gray-900"
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className="px-4 py-3 text-center"
                          style={{ width: col.width, minWidth: col.width }}
                        >
                          {renderCell(col.key, test)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <EditStatusModal
        id={selectedTest?.id ?? null}
        type="milk-test"
        open={modalOpen}
        currentStatus={selectedTest?.requestStatus}
        onOpenChange={setModalOpen}
        onSave={handleSave}
      />
    </>
  );
};

export default MilkTestRequestsTable;
