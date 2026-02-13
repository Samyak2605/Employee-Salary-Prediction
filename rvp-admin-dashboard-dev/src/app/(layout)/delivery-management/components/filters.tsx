"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { Filters, Customer } from "../types";
import { cn } from "@/lib/utils";

interface FiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  customers: Customer[];
  className?: string;
}

export function FiltersComponent({
  filters,
  onFiltersChange,
  customers,
  className,
}: FiltersProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Get unique cities and societies from customers
  const cities = Array.from(new Set(customers.map((c) => c.city))).sort();
  const societies = Array.from(
    new Set(customers.map((c) => c.societyName))
  ).sort();

  const updateFilter = <K extends keyof Filters>(
    key: K,
    value: Filters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    const today = new Date();
    onFiltersChange({
      city: "",
      society: "",
      customerSearch: "",
      dateRange: {
        start: today,
        end: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
      },
      showOnlyScheduled: false,
    });
  };

  const hasActiveFilters =
    filters.city !== "" ||
    filters.society !== "" ||
    filters.customerSearch !== "" ||
    filters.showOnlyScheduled;

  return (
    <div
      className={cn(
        "flex flex-wrap items-end gap-3 p-3 sm:p-4 bg-card border rounded-lg",
        className
      )}
    >
      {/* City Filter */}
      <div className="flex flex-col gap-1.5 w-full sm:min-w-[140px] sm:w-auto">
        <Label htmlFor="city-filter" className="text-xs text-muted-foreground">
          City
        </Label>
        <Select
          value={filters.city || "all"}
          onValueChange={(value) => updateFilter("city", value === "all" ? "" : value)}
        >
          <SelectTrigger id="city-filter" className="h-9">
            <SelectValue placeholder="All Cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Society Filter */}
      <div className="flex flex-col gap-1.5 w-full sm:min-w-[140px] sm:w-auto">
        <Label
          htmlFor="society-filter"
          className="text-xs text-muted-foreground"
        >
          Society
        </Label>
        <Select
          value={filters.society || "all"}
          onValueChange={(value) => updateFilter("society", value === "all" ? "" : value)}
        >
          <SelectTrigger id="society-filter" className="h-9">
            <SelectValue placeholder="All Societies" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Societies</SelectItem>
            {societies.map((society) => (
              <SelectItem key={society} value={society}>
                {society}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Customer Search */}
      <div className="flex flex-col gap-1.5 flex-1 w-full sm:min-w-[200px]">
        <Label
          htmlFor="customer-search"
          className="text-xs text-muted-foreground"
        >
          Customer Name/ID
        </Label>
        <Input
          id="customer-search"
          placeholder="Search customers..."
          value={filters.customerSearch}
          onChange={(e) => updateFilter("customerSearch", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Date Range */}
      <div className="flex flex-col gap-1.5 w-full sm:min-w-[240px] sm:w-auto">
        <Label className="text-xs text-muted-foreground">Date Range</Label>
        <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-9 w-full justify-start text-left font-normal",
                !filters.dateRange && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">
                {filters.dateRange.start && filters.dateRange.end ? (
                  <>
                    {format(filters.dateRange.start, "dd MMM")} -{" "}
                    {format(filters.dateRange.end, "dd MMM")}
                  </>
                ) : (
                  "Pick a date range"
                )}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={{
                from: filters.dateRange.start,
                to: filters.dateRange.end,
              }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  updateFilter("dateRange", {
                    start: range.from,
                    end: range.to,
                  });
                  setIsDatePickerOpen(false);
                }
              }}
              numberOfMonths={2}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Show Only Scheduled Toggle */}
      <div className="flex items-center gap-2 w-full sm:w-auto sm:pt-0">
        <Switch
          checked={filters.showOnlyScheduled}
          onCheckedChange={(checked) =>
            updateFilter("showOnlyScheduled", checked)
          }
          id="show-scheduled"
        />
        <Label
          htmlFor="show-scheduled"
          className="text-sm cursor-pointer whitespace-nowrap"
        >
          Scheduled Only
        </Label>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="w-full sm:w-auto h-9"
        >
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}

