"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type ToolbarState = {
  q: string;
  status: "all" | "1" | "0";
  sortBy: string;
  sortDir: string;
  page: number;
  pageSize: number;
  from: string;
  to: string;
};

export function CustomersToolbar({
  value,
  onChange,
  onReset,
}: {
  value: ToolbarState;
  onChange: (next: ToolbarState) => void;
  totals: { total: number; active: number; newThisMonth: number };
  onReset?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(value.q);

  // Sync local input state when value.q changes from URL
  useEffect(() => {
    setSearchInput(value.q);
  }, [value.q]);

  const set = (patch: Partial<ToolbarState>) => {
    onChange({ ...value, ...patch, page: 1 });
  };

  const handleSearchChange = useDebouncedCallback((searchTerm: string) => {
    // Update parent state
    onChange({ ...value, q: searchTerm, page: 1 });
    
    // Update URL
    const params = new URLSearchParams(searchParams);
    if (searchTerm) {
      params.set("q", searchTerm);
    } else {
      params.delete("q");
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput(val);
    handleSearchChange(val);
  };

  return (
    <div className="w-full">
      {/* Main Toolbar Container */}
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-center
          sm:justify-between sm:gap-4"
      >
        {/* Search Box */}
        <div className="flex-1 sm:w-[220px] sm:flex-none">
          <Label htmlFor="q" className="sr-only">
            Search
          </Label>
          <Input
            id="q"
            placeholder="Search by ID, name or mobile"
            value={searchInput}
            onChange={handleInputChange}
            className="w-full sm:w-[250px] md:w-[300px]"
          />
        </div>

        {/* Filter + Reset Section */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="border border-gray-500 px-3 py-1 text-xs shadow
                  transition-transform duration-200 hover:scale-105 sm:text-sm
                  lg:text-base"
              >
                Filters
              </Button>
            </PopoverTrigger>

            <PopoverContent
              className="mr-4 w-[90vw] p-4 sm:w-[420px] md:w-[440px]"
              align="end"
            >
              <div className="flex w-full flex-col gap-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <Label>From</Label>
                    <Input
                      type="date"
                      value={value.from}
                      onChange={(e) => set({ from: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>To</Label>
                    <Input
                      type="date"
                      value={value.to}
                      onChange={(e) => set({ to: e.target.value })}
                    />
                  </div>
                </div>

                {/* Orders + Status */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <Label>Status</Label>
                    <Select
                      value={value.status}
                      onValueChange={(v: ToolbarState["status"]) =>
                        set({ status: v })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="1">Active</SelectItem>
                        <SelectItem value="0">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="secondary"
            className="rounded border border-red-600 bg-transparent px-3 py-1
              text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm
              lg:text-base"
            onClick={onReset}
          >
            Clear Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
