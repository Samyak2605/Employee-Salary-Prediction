"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

type Props = {
  onAddStockClick: () => void;
};

export default function InventoryFilters({ onAddStockClick }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const stockStatus = searchParams.get("stock_status") ?? "";

  const handleSearchChange = useDebouncedCallback((searchTerm: string) => {
    const params = new URLSearchParams(searchParams);

    if (searchTerm) {
      params.set("search", searchTerm);
      params.set("page", "1");
    } else {
      params.delete("search");
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleStockStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("stock_status", value);
      params.set("page", "1");
    } else {
      params.delete("stock_status");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    router.replace("/inventory");
  };

  return (
    <div className="mb-6 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
      {/* Search Box */}
      <div className="flex w-full lg:max-w-sm">
        <Input
          placeholder="Search by ID, Product Name, or Variant"
          defaultValue={searchParams.get("search") || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full text-xs sm:text-sm lg:text-base"
        />
      </div>

      {/* Button Group */}
      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3 lg:w-auto lg:gap-4">
        {/* Filters Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              className="border border-gray-500 px-3 py-1 text-xs shadow transition-transform duration-200 hover:scale-105 sm:text-sm lg:text-base"
            >
              Filters
             
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-72 rounded-xl border border-gray-200 bg-white p-5 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <div className="flex flex-col gap-4">
              {/* Stock Status */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Stock Status
                </Label>

                <Select
                  value={stockStatus}
                  onValueChange={(value) => handleStockStatusChange(value)}
                >
                  <SelectTrigger className="h-9 w-full text-sm">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="out_of_stock">
                      <div className="flex items-center gap-2">
                        Out of Stock
                      </div>
                    </SelectItem>
                    <SelectItem value="low_stock">
                      <div className="flex items-center gap-2">
                        Going to Out of Stock
                      </div>
                    </SelectItem>
                    <SelectItem value="in_stock">
                      <div className="flex items-center gap-2">
                        Full of Stock
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        <Button
          onClick={clearFilters}
          className="rounded border border-red-600 bg-transparent px-3 py-1 text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm lg:text-base"
        >
          Clear Filters
        </Button>

        {/* Add Stock */}
        <Button
          onClick={onAddStockClick}
          className="border border-green-600 bg-white px-3 py-1 text-xs text-green-600 shadow hover:bg-green-100 sm:text-sm lg:text-base dark:bg-transparent"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Stocks
        </Button>
      </div>
    </div>
  );
}
