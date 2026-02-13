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
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Dispatch, SetStateAction, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import AddProductModal from "./add-product-modal";
import EditProductModal from "./edit-product-modal";

type Props = {
  editProductId: number;
  editModalOpen: boolean;
  refetch: () => void;
  setEditModalOpen: Dispatch<SetStateAction<boolean>>;
  selectedCount: number;
  onChangeStatusClick: () => void;
};

export default function ProductFilters(props: Props) {
  const { editProductId, editModalOpen, setEditModalOpen, refetch, selectedCount, onChangeStatusClick } = props;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [addModalOpen, setAddModalOpen] = useState(false);

  const status = searchParams.get("status") ?? "all";
  const onSale = searchParams.get("onSale") ?? "all";

  const statusOptions = [
    { value: "all", label: "All" },
    { value: "1", label: "Active" },
    { value: "0", label: "Inactive" },
    { value: "out_of_stock", label: "Out of stock" },
  ];

  const saleOptions = [
    { value: "all", label: "All" },
    { value: "true", label: "On Sale" },
    { value: "false", label: "Not on Sale" },
  ];

  const selectedStatusLabel = statusOptions.find((opt) => opt.value === status)?.label || "All";
  const selectedSaleLabel = saleOptions.find((opt) => opt.value === onSale)?.label || "All";

  const handleSearchChange = useDebouncedCallback((searchTerm: string) => {
    const params = new URLSearchParams(searchParams);

    if (searchTerm) {
      params.set("search", searchTerm);
    } else {
      params.delete("search");
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "all") {
      params.delete("status");
    } else {
      params.set("status", value);
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleSaleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "all") {
      params.delete("onSale");
    } else {
      params.set("onSale", value);
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    router.replace("/products");
  };

  return (
    <div
      className="mb-6 flex flex-col items-start justify-between gap-4
        lg:flex-row lg:items-center"
    >
      {/* Search Box */}
      <div className="flex w-full lg:max-w-sm">
        <Input
          placeholder="Search by ID, Name, Supplier, or City"
          defaultValue={searchParams.get("search") || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full text-xs sm:text-sm lg:text-base"
        />
      </div>

      {/* Button Group */}
      <div
        className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3
          lg:w-auto lg:gap-4"
      >
        {/* Change Product Status - Only visible when products are selected */}
        {selectedCount > 0 && (
          <Button
            onClick={onChangeStatusClick}
            className="border border-blue-600 bg-blue-50 px-3 py-1 text-xs
              text-blue-600 shadow hover:bg-blue-100 sm:text-sm lg:text-base
              dark:bg-transparent"
          >
            Change Status ({selectedCount})
          </Button>
        )}

        {/* Filters Dropdown */}
        <DropdownMenu>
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
                <Label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Status
                </Label>

                <Select
                  value={status}
                  onValueChange={(value) => handleFilterChange(value)}
                >
                  <SelectTrigger className="h-8 w-full text-sm">
                    <SelectValue placeholder="All">{selectedStatusLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sale Filter */}
              <div className="flex flex-col gap-2">
                <Label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Sale
                </Label>

                <Select
                  value={onSale}
                  onValueChange={(value) => handleSaleFilterChange(value)}
                >
                  <SelectTrigger className="h-8 w-full text-sm">
                    <SelectValue placeholder="All">{selectedSaleLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {saleOptions.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        <Button
          onClick={clearFilters}
          className="rounded border border-red-600 bg-transparent px-3 py-1
            text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm
            lg:text-base"
        >
          Clear Filters
        </Button>

        {/* Add Product */}
        <Button
          onClick={() => setAddModalOpen(true)}
          className="border border-green-600 bg-amber-50 px-3 py-1 text-xs
            text-green-600 shadow hover:bg-green-100 sm:text-sm lg:text-base
            dark:bg-transparent"
        >
          + Add Product
        </Button>
      </div>

      <AddProductModal open={addModalOpen} onOpenChange={setAddModalOpen} onAdded={refetch} />

      <EditProductModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        productId={editProductId!}
        onEdited={refetch}
      />
    </div>
  );
}
