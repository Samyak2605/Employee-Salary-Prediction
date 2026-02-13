"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { OrderStatus, OrderType } from "../../../../types/order";
import { STATUS_LABEL, STATUS_ORDER } from "./status-badge";

type Props = {
  status: OrderStatus | "all";
  onStatusChange: (status: OrderStatus | "all") => void;
  type: OrderType;
  setType: (type: OrderType) => void;
};

export default function Filters({
  status,
  onStatusChange,
  type,
  setType,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearchChange = useDebouncedCallback((searchTerm: string) => {
    const params = new URLSearchParams(searchParams);
    if (searchTerm) {
      params.set("search", searchTerm);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleReset = () => {
    onStatusChange("all");
    setType("normal");
    router.replace(pathname);
  };

  return (
    <div
      className="mb-6 flex w-full flex-col items-start justify-between gap-4
        lg:flex-row lg:items-center"
    >
      {/* SEARCH BOX */}
      <div className="flex w-full lg:max-w-sm">
        <Input
          placeholder="Search orders..."
          defaultValue={searchParams.get("search") || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full text-xs sm:text-sm lg:text-base"
        />
      </div>

      {/* FILTER / RESET / TYPE TOGGLE */}
      <div
        className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3
          lg:w-auto lg:gap-4"
      >
        {/* FILTERS DROPDOWN */}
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
              {/* STATUS FILTER */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-gray-700
                    dark:text-gray-300"
                >
                  Status
                </label>

                <Select
                  value={status}
                  onValueChange={(v) => {
                    onStatusChange(v as OrderStatus | "all");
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
                    <SelectItem value="all">All</SelectItem>
                    {STATUS_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* CLEAR FILTERS */}
        <Button
          onClick={handleReset}
          className="rounded border border-red-600 bg-transparent px-3 py-1
            text-xs text-red-600 shadow hover:bg-red-100 sm:text-sm
            lg:text-base"
        >
          Clear Filters
        </Button>

        {/* NORMAL / SUBSCRIPTION TOGGLE */}
        <div className="bg-background inline-flex rounded-md border p-1">
          <Button
            size="sm"
            variant="ghost"
            className={`px-3 py-1 text-xs whitespace-nowrap ${
              type === "normal"
                ? "bg-green-600 text-white hover:bg-green-700 hover:text-white"
                : ""
              } `}
            onClick={() => setType("normal")}
          >
            Normal
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className={`px-3 py-1 text-xs whitespace-nowrap ${
              type === "subscription"
                ? "bg-green-600 text-white hover:bg-green-700 hover:text-white"
                : ""
              } `}
            onClick={() => setType("subscription")}
          >
            Subscription
          </Button>
        </div>
      </div>
    </div>
  );
}
