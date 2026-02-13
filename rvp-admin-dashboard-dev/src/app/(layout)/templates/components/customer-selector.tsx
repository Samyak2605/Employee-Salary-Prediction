"use client";

import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
  MultiSelectGroup,
} from "@/components/ui/multi-select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IconUser } from "@tabler/icons-react";
import { fetchCustomers, type FetchCustomersResponse } from "@/lib/api/customer";
import type { Customer } from "@/types/customer";
import { cn } from "@/lib/utils";

interface CustomerSelectorProps {
  selectedCustomerIds: string[];
  onSelectionChange: (customerIds: string[]) => void;
  disabled?: boolean;
}

export function CustomerSelector({
  selectedCustomerIds,
  onSelectionChange,
  disabled = false,
}: CustomerSelectorProps) {
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);

  // Fetch all customers with pagination (fetch all pages)
  const { data, isLoading, isError, error: queryError } = useQuery({
    queryKey: ["customers-for-selection"],
    queryFn: async () => {
      // Fetch first page - fetch all customers regardless of status
      // Pass status as "all" or undefined to get all customers
      const firstPageResponse = await fetchCustomers({
        page: 1,
        limit: 100,
        status: undefined, // Explicitly undefined to get all customers
      });

      console.log("First page response:", firstPageResponse);

      // The API returns { success: true, data: { customers, pagination } }
      if (!firstPageResponse) {
        console.error("Failed to fetch customers - no response");
        return [];
      }

      if (!firstPageResponse.success) {
        console.error("Failed to fetch customers - response not successful:", firstPageResponse);
        return [];
      }

      // Handle response structure
      const responseData = firstPageResponse.data;
      if (!responseData) {
        console.error("No data in response:", firstPageResponse);
        return [];
      }

      // Extract customers - handle both possible structures
      let customers: Customer[] = [];
      let totalPages = 1;

      // Check if responseData has customers property (standard structure)
      if (responseData.customers && Array.isArray(responseData.customers)) {
        // Standard structure: { data: { customers: [], pagination: {} } }
        customers = responseData.customers;
        totalPages = responseData.pagination?.totalPages || 1;
        console.log("Found customers in standard structure:", customers.length);
      } else if (Array.isArray(responseData)) {
        // If data is directly an array
        customers = responseData as Customer[];
        totalPages = 1;
        console.log("Found customers as direct array:", customers.length);
      } else {
        console.error("Unexpected response structure:", responseData);
        console.error("Response keys:", Object.keys(responseData || {}));
        return [];
      }

      // Filter out customers without mobile numbers
      customers = customers.filter(c => c.mobile && c.mobile.trim() !== "");

      const allCustomersData: Customer[] = [...customers];
      console.log("Total pages:", totalPages, "Customers in first page:", allCustomersData.length);

      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, i) =>
            fetchCustomers({
              page: i + 2,
              limit: 100,
              status: undefined, // Explicitly undefined to get all customers
            })
          )
        );

        remainingPages.forEach((pageResponse) => {
          if (pageResponse && pageResponse.success && pageResponse.data) {
            if (pageResponse.data.customers && Array.isArray(pageResponse.data.customers)) {
              allCustomersData.push(...pageResponse.data.customers);
            } else if (Array.isArray(pageResponse.data)) {
              allCustomersData.push(...(pageResponse.data as Customer[]));
            }
          }
        });
      }

      console.log("Total customers fetched:", allCustomersData.length);
      
      if (allCustomersData.length === 0) {
        console.warn("No customers found after fetching all pages");
      }
      
      return allCustomersData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2, // Retry failed requests twice
    retryDelay: 1000, // Wait 1 second between retries
  });

  useEffect(() => {
    if (data && Array.isArray(data) && data.length > 0) {
      setAllCustomers(data);
    } else if (data && Array.isArray(data) && data.length === 0) {
      setAllCustomers([]);
    }
  }, [data]);

  // Get selected customers for display
  const selectedCustomers = useMemo(() => {
    return allCustomers.filter((customer) =>
      selectedCustomerIds.includes(customer.id.toString())
    );
  }, [allCustomers, selectedCustomerIds]);

  // Helper function to get initials from name
  const getInitials = (name: string | null | undefined): string => {
    if (!name) return "CU";
    const parts = name.trim().split(" ");
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Helper function to get avatar color based on name
  const getAvatarColor = (name: string | null | undefined): string => {
    if (!name) return "bg-purple-100 text-purple-700";
    const colors = [
      "bg-purple-100 text-purple-700",
      "bg-orange-100 text-orange-700",
      "bg-blue-100 text-blue-700",
      "bg-pink-100 text-pink-700",
      "bg-green-100 text-green-700",
      "bg-yellow-100 text-yellow-700",
      "bg-indigo-100 text-indigo-700",
      "bg-red-100 text-red-700",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Check if customer is selected
  const isSelected = (customerId: number): boolean => {
    return selectedCustomerIds.includes(customerId.toString());
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium">Select Customers</Label>
      <MultiSelect
        values={selectedCustomerIds}
        onValuesChange={onSelectionChange}
      >
        <MultiSelectTrigger
          className="w-full text-sm"
          disabled={disabled}
        >
          <MultiSelectValue
            placeholder={
              selectedCustomers.length > 0
                ? `${selectedCustomers.length} customer(s) selected`
                : "Search and select customers..."
            }
            overflowBehavior="cutoff"
          />
        </MultiSelectTrigger>
        <MultiSelectContent
          search={{
            placeholder: "Search by name, phone, or ID...",
            emptyMessage: "No customers found",
          }}
          className="w-[95vw] xs:w-[90vw] sm:w-[600px] max-w-[95vw] sm:max-w-[600px] p-0"
        >
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Loading customers...
            </div>
          ) : isError ? (
            <div className="p-4 text-center text-sm text-red-500">
              <p>Failed to load customers</p>
              {queryError && (
                <p className="text-xs mt-1 text-red-400">
                  {queryError instanceof Error ? queryError.message : "Unknown error"}
                </p>
              )}
            </div>
          ) : allCustomers.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No customers found
            </div>
          ) : (
            <div className="w-full">
              {/* Table Header */}
              <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
                <div className="grid grid-cols-[40px_1fr_80px_100px] sm:grid-cols-[40px_1fr_110px_130px] items-center px-2 xs:px-3 sm:px-4 py-2 xs:py-2.5 gap-2 xs:gap-3 sm:gap-4">
                  {/* Checkbox column header */}
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4"></div>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <IconUser className="h-4 w-4 text-gray-500 shrink-0" />
                    <span className="text-xs font-semibold text-gray-700">Name</span>
                  </div>
                  <div className="text-xs font-semibold text-gray-700 text-right">Customer Id</div>
                  <div className="text-xs font-semibold text-gray-700 text-right">Phone Number</div>
                </div>
              </div>
              
              {/* Table Rows */}
              <MultiSelectGroup>
                {allCustomers.map((customer) => {
                  const selected = isSelected(customer.id);
                  
                  return (
                    <MultiSelectItem
                      key={customer.id}
                      value={customer.id.toString()}
                      keywords={[
                        customer.id.toString(),
                        customer.name || "",
                        customer.mobile || "",
                      ]}
                      className={cn(
                        "px-0 py-0 border-b border-gray-100 cursor-pointer rounded-none [&>svg]:hidden", // Hide the default CheckIcon
                        selected 
                          ? "bg-gray-100 hover:bg-gray-100" 
                          : "hover:bg-gray-50"
                      )}
                    >
                      {/* Grid with checkbox column - CheckIcon is hidden, we show our own checkbox */}
                      <div className="grid grid-cols-[40px_1fr_80px_100px] sm:grid-cols-[40px_1fr_110px_130px] items-center w-full px-2 xs:px-3 sm:px-4 py-2 xs:py-2.5 gap-2 xs:gap-3 sm:gap-4 -ml-6">
                        {/* Checkbox Column */}
                        <div className="flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={selected}
                            readOnly
                            className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer pointer-events-none"
                          />
                        </div>
                        
                        {/* Name Column */}
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarFallback
                              className={cn(
                                "text-sm font-medium",
                                getAvatarColor(customer.name)
                              )}
                            >
                              {getInitials(customer.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium text-gray-900">
                            {customer.name || "N/A"}
                          </span>
                        </div>
                        
                        {/* Customer Id Column - display directly from API */}
                        <div className="text-xs text-gray-600 font-mono text-right">
                          {customer.id}
                        </div>
                        
                        {/* Phone Number Column */}
                        <div className="text-xs text-gray-600 text-right truncate">
                          {customer.mobile || "-"}
                        </div>
                      </div>
                    </MultiSelectItem>
                  );
                })}
              </MultiSelectGroup>
            </div>
          )}
        </MultiSelectContent>
      </MultiSelect>

      {/* Selected Customers Display */}
      {selectedCustomers.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedCustomers.map((customer) => (
            <Badge
              key={customer.id}
              variant="secondary"
              className="text-xs flex items-center gap-1"
            >
              <span className="truncate max-w-[120px]">
                {customer.name || `ID: ${customer.id}`}
              </span>
              <button
                onClick={() => {
                  const newSelection = selectedCustomerIds.filter(
                    (id) => id !== customer.id.toString()
                  );
                  onSelectionChange(newSelection);
                }}
                className="ml-1 hover:text-red-500"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Customer Count */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs">
          {selectedCustomers.length} customer(s) selected
        </Badge>
      </div>
    </div>
  );
}

