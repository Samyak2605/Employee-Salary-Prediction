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
import { useFarmVisitsData } from "../hooks/useDashboardData";
import { Search, Pencil } from "lucide-react";
import Loading from "@/components/loading";
import type { FarmVisit } from "@/types/dashboard";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { changeFarmVisitsStatus } from "@/actions/dashboard";
import { toast } from "sonner";
import { EditStatusModal } from "./EditStatusModal";
import { useDebouncedCallback } from "use-debounce";

const FarmVisitsTable = () => {
  const { data, isLoading, refetch } = useFarmVisitsData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedVisit, setSelectedVisit] = useState<FarmVisit | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearchTerm(value);
  }, 300);

  const farmVisits: FarmVisit[] = data ?? [];
  const [visitList, setVisitList] = useState<FarmVisit[]>(farmVisits);

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof FarmVisit>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (data) setVisitList(data);
  }, [data]);

  const handleSortChange = (key: keyof FarmVisit, dir: "asc" | "desc") => {
    setSortBy(key);
    setSortDir(dir);
  };

  // Columns configuration
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "70px" },
    { key: "supplier", label: "Supplier", sortable: true, width: "100px" },
    { key: "customer", label: "Customer", sortable: true, width: "100px" },
    { key: "farmName", label: "Farm Name", sortable: true, width: "120px" },
    {
      key: "visitDatetime",
      label: "Visit Date",
      sortable: true,
      width: "130px",
    },
    { key: "visitPurpose", label: "Purpose", sortable: false, width: "100px" },
    { key: "rating", label: "Rating", sortable: true, width: "50px" },
    { key: "status", label: "Status", sortable: true, width: "80px" },
    { key: "actions", label: "Actions", sortable: false, width: "80px" },
  ] as const;

  const filteredVisits = visitList.filter((visit) => {
    const matchesSearch =
      visit.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.farmName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || visit.status === statusFilter;
    const matchesDate =
      !dateFilter || visit.visitDatetime.startsWith(dateFilter);

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sorted data
  const sortedVisits = useMemo(() => {
    return [...filteredVisits].sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];

      // Date sorting
      if (sortBy === "visitDatetime") {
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
  }, [filteredVisits, sortBy, sortDir]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      completed: "bg-green-100 text-green-800 border border-green-400",
      pending: "bg-yellow-100 text-yellow-800 border border-yellow-400",
      scheduled: "bg-blue-100 text-blue-800 border border-blue-400",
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

  const handleEditClick = (visit: FarmVisit) => {
    setSelectedVisit(visit);
    setModalOpen(true);
  };

  const handleSave = async (id: number, status: string) => {
    try {
      const result = await changeFarmVisitsStatus(id, status as any);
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

  const renderCell = (key: string, visit: FarmVisit) => {
    switch (key) {
      case "id":
        return `${visit.id}`;
      case "supplier":
        return (
          <span className=" truncate not-inert:" title={visit.supplier}>
            {visit.supplier}
          </span>
        );
        
      case "customer":
          return (
          <span className=" truncate" title={visit.customer}>
            {visit.customer}
          </span>
        );
      case "farmName":
        return (
          <span className=" truncate" title={visit.farmName}>
            {visit.farmName}
          </span>
        );
      case "visitDatetime":
        return formatDate(visit.visitDatetime);
      case "visitPurpose":
        return visit.visitPurpose;
      case "rating":
        return visit.rating ? (
          <span className="font-medium text-yellow-600">
            ★ {parseFloat(visit.rating).toFixed(1)}
          </span>
        ) : (
          <span className="text-gray-400">0</span>
        );
      case "status":
        return (
          <Badge className={`${getStatusColor(visit.status)} font-semibold`}>
            {visit.status.toUpperCase()}
          </Badge>
        );
      case "actions":
        return (
          <button
            onClick={() => handleEditClick(visit)}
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
      Farm Visits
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
          placeholder="Search customer, supplier, farm..."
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
          <SelectItem value="scheduled">Scheduled</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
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
              <table className="w-full min-w-[1000px] border-collapse text-sm">
                <thead
                  className="dark:bg-background sticky top-0 z-10 bg-white
                    shadow-sm"
                >
                  <tr className="border-b">
                    <SortableTableHeader
                      columns={columns}
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSortChange={handleSortChange}
                    />
                  </tr>
                </thead>
                <tbody>
                  {sortedVisits.length > 0 ? (
                    sortedVisits.map((visit) => (
                      <tr
                        key={visit.id}
                        className="border-b hover:bg-gray-50
                          dark:hover:bg-gray-900"
                      >
                        {columns.map((col) => (
                          <td
                            key={col.key}
                            className="px-4 py-3 text-center"
                            style={{ width: col.width, minWidth: col.width }}
                          >
                            {renderCell(col.key, visit)}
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
                        No farm visits found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <EditStatusModal
        id={selectedVisit?.id ?? null}
        type="farm-visit"
        open={modalOpen}
        currentStatus={selectedVisit?.status}
        onOpenChange={setModalOpen}
        onSave={handleSave}
      />
    </>
  );
};

export default FarmVisitsTable;
