"use client";

import { useState, useRef } from "react";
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

import AddBannerModal from "./AddBannerModal";
import type { Banner } from "@/types/banner";

type Filters = {
  status: "ALL" | "ACTIVE" | "INACTIVE";
  type: string;
};

type Props = {
  filters: Filters;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onFilterChange: (key: keyof Filters, value: string) => void;
  onClearFilters: () => void;
  banners: Banner[];
  onBannerAdded: () => void;
};

export default function BannerFilters(props: Props) {
  const {
    filters,
    searchTerm,
    onSearchChange,
    onFilterChange,
    onClearFilters,
    onBannerAdded,
    banners,
  } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Extract unique types
  const bannerTypes = Array.from(new Set(banners.map((b) => b.type)));

  return (
    <div
      className="mb-6 flex flex-col items-start justify-between gap-4
        lg:flex-row lg:items-center"
    >
      {/* Search Box */}
      <div className="flex w-full lg:max-w-sm">
        <Input
          placeholder="Search by Type or ID"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full text-xs sm:text-sm lg:text-base"
        />
      </div>

      {/* Button Group */}
      <div
        className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3
          lg:w-auto lg:gap-4"
      >
        {/* Filters Dropdown */}
        <div ref={dropdownRef}>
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
                    onValueChange={(value) => {
                      onFilterChange("status", value);
                      setDropdownOpen(false);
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
                      <SelectItem value="ALL">All</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Type */}
                <div className="flex flex-col gap-2">
                  <label
                    className="text-sm font-medium text-gray-700
                      dark:text-gray-300"
                  >
                    Type
                  </label>

                  <Select
                    value={filters.type}
                    onValueChange={(value) => {
                      onFilterChange("type", value);
                      setDropdownOpen(false);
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
                      <SelectItem value="ALL">All</SelectItem>
                      {bannerTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Clear Filters */}
        <Button
          onClick={onClearFilters}
          className="rounded border border-red-600 bg-transparent px-3 py-1
            text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm
            lg:text-base"
        >
          Clear Filters
        </Button>

        {/* Add Banner */}
        <Button
          onClick={() => setModalOpen(true)}
          className="border border-green-600 bg-amber-50 px-3 py-1 text-xs
            text-green-600 shadow hover:bg-green-100 sm:text-sm lg:text-base
            dark:bg-transparent"
        >
          + Add Banner
        </Button>
      </div>

      {/* Add Banner Modal */}
      <AddBannerModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onBannerAdded={onBannerAdded}
      />
    </div>
  );
}
