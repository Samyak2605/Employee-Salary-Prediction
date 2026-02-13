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
import AddSupplierModal from "./AddSupplierForm";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Filters = {
  search: string;
  status: "all" | "active" | "inactive";
};

type Props = {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  onClearFilters: () => void;
  onSupplierAdded: () => void;
};

export default function SupplierFilters(props: Props) {
  const { filters, onFilterChange, onClearFilters, onSupplierAdded } = props;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [modalOpen, setModalOpen] = useState(false);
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
            className="w-72 rounded-xl border border-gray-200 bg-white p-5
              shadow-xl dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex flex-col gap-4">
              {/* Status */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Status
                </label>

                <Select
                  value={filters.status}
                  onValueChange={(value: "all" | "active" | "inactive") => {
                    onFilterChange({ ...filters, status: value });
                    setDropdownOpen(false);
                    
                    // Update URL
                    const params = new URLSearchParams(searchParams);
                    if (value !== "all") {
                      params.set("status", value);
                    } else {
                      params.delete("status");
                    }
                    params.set("page", "1");
                    router.replace(`${pathname}?${params.toString()}`);
                  }}
                >
                  <SelectTrigger
                    className="w-full rounded-md border border-gray-300 p-2
                      text-sm dark:border-gray-600 dark:bg-gray-700
                      dark:text-white"
                  >
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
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

        {/* Add Supplier */}
        <Button
          onClick={() => setModalOpen(true)}
          className="border border-green-600 bg-amber-50 px-3 py-1 text-xs
            text-green-600 shadow hover:bg-green-100 sm:text-sm lg:text-base
            dark:bg-transparent"
        >
          + Add Supplier
        </Button>
      </div>

      {/* Add Supplier Modal */}
      <AddSupplierModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSupplierAdded={onSupplierAdded}
      />
    </div>
  );
}