"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  onClearFilters: () => void;
  onAddClick: () => void;
};

export default function BlogFilters({
  onClearFilters,
  onAddClick,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);

  const publishedFrom = searchParams.get("publishedFrom") ?? "";
  const publishedTo = searchParams.get("publishedTo") ?? "";
  const modifiedFrom = searchParams.get("modifiedFrom") ?? "";
  const modifiedTo = searchParams.get("modifiedTo") ?? "";

  const handleSearchChange = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div
      className="mb-6 flex flex-col items-start justify-between gap-4
        lg:flex-row lg:items-center"
    >
      {/* Search Box */}
      <div className="flex w-full lg:max-w-lg">
        <Input
          placeholder="Search by ID or title"
          defaultValue={searchParams.get("search") || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full py-1.5 text-[10px] sm:py-2 sm:text-xs md:text-sm
            lg:text-base"
        />
      </div>

      {/* Button Group */}
      <div
        className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3
          lg:w-auto lg:gap-4"
      >
        {/* Filters Dropdown */}
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              className="border border-gray-500 px-2 py-1 text-[10px] shadow
                transition-transform duration-200 hover:scale-105 sm:px-3
                sm:py-1.5 sm:text-xs md:px-4 md:py-2 md:text-sm lg:text-base"
            >
              Filters
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-72 rounded-xl border border-gray-200 p-5 shadow-xl
              dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex flex-col gap-4">
              {/* Published Date Range */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Published Date
                </Label>
                <div className="flex gap-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 dark:text-gray-400">
                      From
                    </label>
                    <Input
                      type="date"
                      value={publishedFrom}
                      onChange={(e) => {
                        handleFilterChange("publishedFrom", e.target.value);
                      }}
                      className="text-xs sm:text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 dark:text-gray-400">
                      To
                    </label>
                    <Input
                      type="date"
                      value={publishedTo}
                      onChange={(e) => {
                        handleFilterChange("publishedTo", e.target.value);
                      }}
                      className="text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Modified Date Range */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Modified Date
                </Label>
                <div className="flex gap-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 dark:text-gray-400">
                      From
                    </label>
                    <Input
                      type="date"
                      value={modifiedFrom}
                      onChange={(e) => {
                        handleFilterChange("modifiedFrom", e.target.value);
                      }}
                      className="text-xs sm:text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 dark:text-gray-400">
                      To
                    </label>
                    <Input
                      type="date"
                      value={modifiedTo}
                      onChange={(e) => {
                        handleFilterChange("modifiedTo", e.target.value);
                      }}
                      className="text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        <Button
          onClick={onClearFilters}
          className="rounded border border-red-600 bg-transparent px-2 py-1
            text-[10px] text-red-600 shadow hover:bg-red-100 sm:px-3 sm:py-1.5
            sm:text-xs md:px-4 md:py-2 md:text-sm lg:text-base"
        >
          Clear
        </Button>

        {/* Add Blog */}
        <Button
          onClick={onAddClick}
          className="border border-green-600 bg-amber-50 px-2 py-1 text-[10px]
            text-green-600 shadow hover:bg-green-100 sm:px-3 sm:py-1.5 sm:text-xs
            md:px-4 md:py-2 md:text-sm lg:text-base dark:bg-transparent"
        >
          + Add Blog
        </Button>
      </div>
    </div>
  );
}
