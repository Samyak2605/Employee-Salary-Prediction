"use client";

import { useState, useEffect } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Filters = {
  search: string;
  status: "all" | "credit" | "debit";
  dateRange: "all" | "today" | "last7days" | "thismonth";
  minAmount: string;
  maxAmount: string;
};

type Props = {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  onClearFilters: () => void;
};

export default function WalletFilters(props: Props) {
  const { filters, onFilterChange, onClearFilters } = props;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.search);

  // Sync local input state when filters.search changes from URL
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  const handleSearchChange = useDebouncedCallback((searchTerm: string) => {
    // Update parent state
    onFilterChange({ ...filters, search: searchTerm });
    
    // Update URL
    const params = new URLSearchParams(searchParams);
    if (searchTerm) {
      params.set("search", searchTerm);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    handleSearchChange(value);
  };

  return (
    <div
      className="mb-6 flex flex-col items-start justify-between gap-4
        lg:flex-row lg:items-center"
    >
      {/* Search Box */}
      <div className="flex w-full lg:max-w-sm">
        <Input
          placeholder="Search by ID or name..."
          value={searchInput}
          onChange={handleInputChange}
          className="w-full text-xs sm:text-sm lg:text-base"
        />
      </div>

      {/* Button Group */}
      <div
        className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3
          lg:w-auto lg:gap-4"
      >
        {/* Filters Dropdown */}
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              className="border border-gray-500 px-3 py-1 text-xs shadow
                transition-transform duration-200 hover:scale-105 sm:text-sm
                lg:text-base"
            >
              Filters
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-80 rounded-xl border border-gray-200 bg-white p-5
              shadow-xl dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex flex-col gap-4">
              {/* Transaction Type */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Transaction status
                </label>

                <Select
                  value={filters.status}
                  onValueChange={(value: "all" | "credit" | "debit") => {
                    onFilterChange({ ...filters, status: value });
                  }}
                >
                  <SelectTrigger
                    className="w-full rounded-md border border-gray-300 p-2
                      text-sm dark:border-gray-600 dark:bg-gray-700
                      dark:text-white"
                  >
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="credit">Credit Only</SelectItem>
                    <SelectItem value="debit">Debit Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Date Range
                </label>

                <Select
                  value={filters.dateRange}
                  onValueChange={(
                    value: "all" | "today" | "last7days" | "thismonth"
                  ) => {
                    onFilterChange({ ...filters, dateRange: value });
                  }}
                >
                  <SelectTrigger
                    className="w-full rounded-md border border-gray-300 p-2
                      text-sm dark:border-gray-600 dark:bg-gray-700
                      dark:text-white"
                  >
                    <SelectValue placeholder="Select date range" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="last7days">Last 7 Days</SelectItem>
                    <SelectItem value="thismonth">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Amount Range */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Amount Range
                </label>

                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.minAmount}
                    onChange={(e) =>
                      onFilterChange({ ...filters, minAmount: e.target.value })
                    }
                    className="w-full rounded-md border border-gray-300 p-2
                      text-sm dark:border-gray-600 dark:bg-gray-700
                      dark:text-white"
                  />
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.maxAmount}
                    onChange={(e) =>
                      onFilterChange({ ...filters, maxAmount: e.target.value })
                    }
                    className="w-full rounded-md border border-gray-300 p-2
                      text-sm dark:border-gray-600 dark:bg-gray-700
                      dark:text-white"
                  />
                </div>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        <Button
          onClick={onClearFilters}
          className="rounded border border-red-600 bg-transparent px-3 py-1
            text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm
            lg:text-base"
        >
          Clear Filters
        </Button>
      </div>
    </div>
  );
}

