import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Button } from "../../../../components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../components/ui/popover";
import { Users, TrendingUp, ShoppingCart, Package, Calendar, ArrowUp, ArrowDown } from "lucide-react";
import { useSummaryData, useDeliveriesData } from "../hooks/useDashboardData";
import type { Delivery } from "@/types/dashboard";
import { Skeleton } from "../../../../components/ui/skeleton";

// Helper function to get default dates (one month ago to today)
const getDefaultDates = () => {
  const today = new Date();
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(today.getMonth() - 1);
  
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(oneMonthAgo),
    endDate: formatDate(today),
  };
};

// Helper function to format date for input
const formatDateForInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Quick filter options
const getQuickFilterDates = (filter: "lastDay" | "last7Days" | "lastMonth") => {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  
  let startDate: Date;
  
  switch (filter) {
    case "lastDay":
      startDate = new Date(today);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "last7Days":
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "lastMonth":
      startDate = new Date(today);
      startDate.setMonth(today.getMonth() - 1);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;
  }
  
  return {
    startDate: formatDateForInput(startDate),
    endDate: formatDateForInput(today),
  };
};

// Delta Indicator Component
const DeltaIndicator = ({ delta }: { delta: number | null }) => {
  if (delta === null) {
    return (
      <span className="text-xs text-gray-500">—</span>
    );
  }

  const isPositive = delta > 0;
  const colorClass = isPositive ? "text-green-600" : "text-red-600";
  const Icon = isPositive ? ArrowUp : ArrowDown;
  const sign = isPositive ? "+" : "";

  return (
    <span className={`text-xs flex items-center gap-1 ${colorClass}`}>
      <Icon className="h-3 w-3" />
      {sign}{delta.toFixed(1)}% vs last period
    </span>
  );
};

const SummaryCards = () => {
  const defaultDates = getDefaultDates();
  const [startDate, setStartDate] = useState(defaultDates.startDate);
  const [endDate, setEndDate] = useState(defaultDates.endDate);
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const { data, isLoading, refetch } = useSummaryData(startDate, endDate);
  const { data: deliveriesData } = useDeliveriesData();

  // Calculate total orders for Orders Summary
  const totalOrders = useMemo(() => {
    return (data?.totalNormalOrder || 0) + (data?.totalSubscriptionOrder || 0);
  }, [data]);

  // Validate date range
  const validateDateRange = (start: string, end: string): string | null => {
    if (!start || !end) return null;
    
    const startDateObj = new Date(start);
    const endDateObj = new Date(end);
    
    if (startDateObj > endDateObj) {
      return "Start date cannot be greater than end date";
    }
    
    return null;
  };

  // Check if date range is valid
  const isDateRangeValid = useMemo(() => {
    return !validateDateRange(startDate, endDate);
  }, [startDate, endDate]);

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    const error = validateDateRange(value, endDate);
    setDateError(error);
    
    // Auto-adjust end date if start date is after end date
    if (value && endDate && new Date(value) > new Date(endDate)) {
      setEndDate(value);
      setDateError(null);
    }
  };

  const handleEndDateChange = (value: string) => {
    setEndDate(value);
    const error = validateDateRange(startDate, value);
    setDateError(error);
    
    // Auto-adjust start date if end date is before start date
    if (value && startDate && new Date(value) < new Date(startDate)) {
      setStartDate(value);
      setDateError(null);
    }
  };

  const handleApplyDateRange = () => {
    const error = validateDateRange(startDate, endDate);
    if (error) {
      setDateError(error);
      return;
    }
    
    setDateError(null);
    refetch();
    setDateRangeOpen(false);
  };

  const handleQuickFilter = (filter: "lastDay" | "last7Days" | "lastMonth") => {
    const dates = getQuickFilterDates(filter);
    setStartDate(dates.startDate);
    setEndDate(dates.endDate);
    setDateError(null); // Clear any validation errors
    // Refetch will happen automatically due to query key change
  };

  // Calculate orders from upcoming deliveries table
  const upcomingOrdersStats = useMemo(() => {
    if (!deliveriesData) {
      return {
        total: 0,
        normal: 0,
        subscription: 0,
      };
    }

    // Filter out completed orders (same logic as DeliveriesTable)
    const filtered = deliveriesData.filter(
      (delivery: Delivery) => delivery.status !== "completed"
    );

    const normalCount = filtered.filter((d: Delivery) => d.type === "normal").length;
    const subscriptionCount = filtered.filter(
      (d: Delivery) => d.type === "subscription"
    ).length;

    return {
      total: filtered.length,
      normal: normalCount,
      subscription: subscriptionCount,
    };
  }, [deliveriesData]);

  if (isLoading) {
    return (
      <div className="mb-6 w-full overflow-hidden px-2 sm:px-4 lg:px-0">
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Merged Card Skeleton */}
          <Card className="w-full overflow-hidden transition-shadow hover:shadow-lg lg:col-span-8">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3 sm:pb-2">
              <Skeleton className="h-4 w-32 sm:h-5 sm:w-40" />
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <Skeleton className="h-8 w-20 sm:w-24" />
                <Skeleton className="h-8 w-24 sm:w-28" />
                <Skeleton className="h-8 w-24 sm:w-28" />
                <Skeleton className="h-8 w-24 sm:w-28" />
              </div>
            </CardHeader>
            <CardContent className="overflow-hidden pt-0">
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                <div className="min-w-0 space-y-2 sm:space-y-2.5">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-8 w-20 sm:h-10 lg:h-8 xl:h-10" />
                  <Skeleton className="h-4 w-24" />
                  <div className="flex justify-between gap-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
                <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:space-y-2.5 sm:border-l-0 sm:border-t sm:pt-0 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-8 w-32 sm:h-10 lg:h-8 xl:h-10" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:col-span-2 sm:space-y-2.5 sm:border-l-0 sm:border-t sm:pt-0 lg:col-span-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-8 w-16 sm:h-10 lg:h-8 xl:h-10" />
                  <Skeleton className="h-4 w-24" />
                  <div className="flex justify-between gap-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:space-y-2.5">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-8 w-24 sm:h-10 lg:h-8 xl:h-10" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:col-span-2 sm:space-y-2.5 sm:border-l-0 lg:col-span-1 lg:border-l lg:pl-6">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-8 w-24 sm:h-10 lg:h-8 xl:h-10" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Orders Skeleton */}
          <Card className="w-full overflow-hidden transition-shadow hover:shadow-lg lg:col-span-4">
            <CardHeader className="flex flex-row items-center justify-between pb-3 sm:pb-2">
              <Skeleton className="h-4 w-32 sm:h-5 sm:w-36" />
              <Skeleton className="h-8 w-8 shrink-0 rounded-lg sm:h-10 sm:w-10" />
            </CardHeader>
            <CardContent className="space-y-2.5 sm:space-y-2">
              <Skeleton className="h-8 w-16 sm:h-10 lg:h-8 xl:h-10" />
              <div className="flex justify-between gap-2 pt-2">
                <Skeleton className="h-4 w-16 sm:h-5" />
                <Skeleton className="h-4 w-8 sm:h-5" />
              </div>
              <div className="flex justify-between gap-2">
                <Skeleton className="h-4 w-24 sm:h-5" />
                <Skeleton className="h-4 w-8 sm:h-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 w-full overflow-hidden px-2 sm:px-4 lg:px-0">
      {/* Summary Cards */}
      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Merged Card: Total Customers, Total Sales, Orders Summary, AOV */}
        <Card className="w-full overflow-hidden transition-shadow hover:shadow-lg lg:col-span-8">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3 sm:pb-2">
            <CardTitle className="text-sm font-medium sm:text-base">Dashboard Summary</CardTitle>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              {/* Quick Filter Buttons */}
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter("lastDay")}
                  className="h-8 flex-1 px-2 text-xs sm:flex-initial sm:min-w-[80px] sm:px-3"
                >
                  Last Day
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter("last7Days")}
                  className="h-8 flex-1 px-2 text-xs sm:flex-initial sm:min-w-[100px] sm:px-3"
                >
                  Last 7 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter("lastMonth")}
                  className="h-8 flex-1 px-2 text-xs sm:flex-initial sm:min-w-[100px] sm:px-3"
                >
                  Last Month
                </Button>
              </div>
              
              <Popover open={dateRangeOpen} onOpenChange={setDateRangeOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-full px-2 text-xs sm:w-auto sm:px-3"
                  >
                    <Calendar className="mr-1 h-3 w-3 shrink-0" />
                    <span className="hidden sm:inline">Date Range</span>
                    <span className="sm:hidden">Range</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="end" sideOffset={5}>
                  <div className="flex flex-col gap-4 min-w-[280px]">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Custom Range</Label>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-sm">Start Date</Label>
                      <Input
                        type="date"
                        value={startDate}
                        max={endDate}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className={`w-full ${dateError ? "border-red-500" : ""}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm">End Date</Label>
                      <Input
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                        className={`w-full ${dateError ? "border-red-500" : ""}`}
                      />
                      {dateError && (
                        <p className="text-xs text-red-500 mt-1">{dateError}</p>
                      )}
                    </div>
                    <Button
                      onClick={handleApplyDateRange}
                      disabled={!isDateRangeValid || !!dateError}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Apply Filter
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardHeader>
          <CardContent className="overflow-hidden pt-0">
            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {/* Total Customers Section */}
              <div className="min-w-0 space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-gray-600 sm:h-5 sm:w-5" />
                  <span className="truncate text-sm font-medium text-gray-600 sm:text-base">Total Customers</span>
                </div>
                <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
                  {data?.totalCustomers || 0}
                </div>
                <DeltaIndicator delta={data?.deltas?.totalCustomers ?? null} />
                {data?.customerBreakdown && (
                  <div className="flex items-center justify-between gap-2 text-xs text-gray-500 sm:text-sm">
                    <span className="truncate">Active: {data.customerBreakdown.active}</span>
                    <span className="truncate">Inactive: {data.customerBreakdown.inactive}</span>
                  </div>
                )}
              </div>

              {/* Total Sales Section */}
              <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:space-y-2.5 sm:border-l-0 sm:border-t sm:pt-0 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 shrink-0 text-gray-600 sm:h-5 sm:w-5" />
                  <span className="truncate text-sm font-medium text-gray-600 sm:text-base">Total Sales</span>
                </div>
                <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
                  ₹{(data?.totalSales || 0).toLocaleString("en-IN")}
                </div>
                <DeltaIndicator delta={data?.deltas?.totalSales ?? null} />
              </div>

              {/* Orders Summary Section */}
              <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:col-span-2 sm:space-y-2.5 sm:border-l-0 sm:border-t sm:pt-0 lg:col-span-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 shrink-0 text-gray-600 sm:h-5 sm:w-5" />
                  <span className="truncate text-sm font-medium text-gray-600 sm:text-base">Orders Summary</span>
                </div>
                <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
                  {totalOrders}
                </div>
                <DeltaIndicator delta={data?.deltas?.totalOrders ?? null} />
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500 sm:text-sm">
                  <span className="truncate">Normal: {data?.totalNormalOrder || 0}</span>
                  <span className="truncate">Subscription: {data?.totalSubscriptionOrder || 0}</span>
                </div>
              </div>

              {/* AOV - Normal Orders Section */}
              <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:space-y-2.5">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 shrink-0 text-gray-600 sm:h-5 sm:w-5" />
                  <span className="truncate text-sm font-medium text-gray-600 sm:text-base">AOV (Normal)</span>
                </div>
                <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
                  ₹{((data?.aovNormal || 0) > 0 ? data.aovNormal : 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </div>
                <DeltaIndicator delta={data?.deltas?.aovNormal ?? null} />
                <div className="truncate text-xs text-gray-500 sm:text-sm">
                  {data?.totalNormalOrder || 0} orders
                </div>
              </div>

              {/* AOV - Subscription Orders Section */}
              <div className="min-w-0 space-y-2 border-t border-gray-200 pt-4 sm:col-span-2 sm:space-y-2.5 sm:border-l-0 lg:col-span-1 lg:border-l lg:pl-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 shrink-0 text-gray-600 sm:h-5 sm:w-5" />
                  <span className="truncate text-sm font-medium text-gray-600 sm:text-base">AOV (Subscription)</span>
                </div>
                <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
                  ₹{((data?.aovSubscription || 0) > 0 ? data.aovSubscription : 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </div>
                <DeltaIndicator delta={data?.deltas?.aovSubscription ?? null} />
                <div className="truncate text-xs text-gray-500 sm:text-sm">
                  {data?.totalSubscriptionOrder || 0} orders
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Upcoming Orders */}
        <Card className="w-full overflow-hidden transition-shadow hover:shadow-lg lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between pb-3 sm:pb-2">
            <CardTitle className="truncate text-sm font-medium sm:text-base">Upcoming Orders</CardTitle>
            <div className="shrink-0 rounded-lg bg-gray-50 p-2">
              <Package className="h-4 w-4 text-gray-600 sm:h-5 sm:w-5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 sm:space-y-2">
            <div className="truncate text-2xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
              {upcomingOrdersStats.total}
            </div>
            <div className="flex items-center justify-between gap-2 text-sm sm:text-base">
              <span className="truncate text-gray-600">Normal:</span>
              <span className="truncate font-medium">{upcomingOrdersStats.normal}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm sm:text-base">
              <span className="truncate text-gray-600">Subscription:</span>
              <span className="truncate font-medium">{upcomingOrdersStats.subscription}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SummaryCards;
