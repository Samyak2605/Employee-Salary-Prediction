"use client";

import { useState, useMemo, useEffect } from "react";
import { addDays, format, isAfter, isBefore, parseISO } from "date-fns";
import { generateDummyData } from "../utils/dummy-data";
import { Filters, Customer, DeliveryQuantity, EditHistory, UserRole } from "../types";
import { DeliverySpreadsheet } from "./delivery-spreadsheet";
import { FiltersComponent } from "./filters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// For now, using dummy user role - in real app, get from auth context
const CURRENT_USER_ROLE: UserRole = "Admin";

export default function DeliveryManagement() {
  // Initialize with dummy data
  const [data, setData] = useState(() => generateDummyData(50, 7));
  
  // Initialize filters with default date range (today + 7 days)
  const [filters, setFilters] = useState<Filters>(() => {
    const today = new Date();
    return {
      city: "",
      society: "",
      customerSearch: "",
      dateRange: {
        start: today,
        end: addDays(today, 7),
      },
      showOnlyScheduled: false,
    };
  });

  // Filter customers based on filters
  const filteredCustomers = useMemo(() => {
    let filtered = [...data.customers];

    // Filter by city
    if (filters.city) {
      filtered = filtered.filter((c) => c.city === filters.city);
    }

    // Filter by society
    if (filters.society) {
      filtered = filtered.filter((c) => c.societyName === filters.society);
    }

    // Filter by customer search
    if (filters.customerSearch) {
      const search = filters.customerSearch.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.customerId.toLowerCase().includes(search)
      );
    }

    // Filter by scheduled deliveries only
    if (filters.showOnlyScheduled) {
      const dateStrings = getDateStringsInRange(
        filters.dateRange.start,
        filters.dateRange.end
      );
      filtered = filtered.filter((customer) => {
        return dateStrings.some((dateStr) => {
          const key = `${customer.id}-${dateStr}`;
          const delivery = data.deliveries.find(
            (d) => `${d.customerId}-${d.date}` === key
          );
          return delivery && delivery.quantity !== null;
        });
      });
    }

    return filtered;
  }, [data.customers, data.deliveries, filters]);

  // Filter deliveries based on date range
  const filteredDeliveries = useMemo(() => {
    const dateStrings = getDateStringsInRange(
      filters.dateRange.start,
      filters.dateRange.end
    );
    return data.deliveries.filter((delivery) =>
      dateStrings.includes(delivery.date)
    );
  }, [data.deliveries, filters.dateRange]);

  // Filter edit history based on date range and customers
  const filteredEditHistory = useMemo(() => {
    const dateStrings = getDateStringsInRange(
      filters.dateRange.start,
      filters.dateRange.end
    );
    const customerIds = new Set(filteredCustomers.map((c) => c.id));
    return data.editHistory.filter(
      (entry) =>
        dateStrings.includes(entry.date) && customerIds.has(entry.customerId)
    );
  }, [data.editHistory, filters.dateRange, filteredCustomers]);

  // Handle edit
  const handleEdit = (
    customerId: string,
    date: string,
    newQuantity: number | null,
    comment: string
  ) => {
    // Update delivery
    setData((prev) => {
      const newDeliveries = [...prev.deliveries];
      const index = newDeliveries.findIndex(
        (d) => d.customerId === customerId && d.date === date
      );

      if (newQuantity === null) {
        // Remove delivery if quantity is null
        if (index !== -1) {
          newDeliveries.splice(index, 1);
        }
      } else {
        // Update or add delivery
        if (index !== -1) {
          newDeliveries[index] = { ...newDeliveries[index], quantity: newQuantity };
        } else {
          newDeliveries.push({
            customerId,
            date,
            quantity: newQuantity,
          });
        }
      }

      // Add edit history
      const oldDelivery = prev.deliveries.find(
        (d) => d.customerId === customerId && d.date === date
      );
      const newHistory: EditHistory = {
        id: `edit-${Date.now()}`,
        customerId,
        date,
        oldQuantity: oldDelivery?.quantity ?? null,
        newQuantity,
        comment,
        editedBy: {
          userId: "current-user",
          role: CURRENT_USER_ROLE,
          name: "Current User",
        },
        editedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        deliveries: newDeliveries,
        editHistory: [newHistory, ...prev.editHistory],
      };
    });
  };

  return (
    <div className="space-y-4 w-full">
      <Card>
        <CardHeader>
          <CardTitle>Filters & Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <FiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            customers={data.customers}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Delivery Schedule ({filteredCustomers.length} customers)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <DeliverySpreadsheet
            customers={filteredCustomers}
            deliveries={filteredDeliveries}
            editHistory={filteredEditHistory}
            dateRange={filters.dateRange}
            userRole={CURRENT_USER_ROLE}
            onEdit={handleEdit}
          />
        </CardContent>
      </Card>
    </div>
  );
}

// Helper function to get date strings in range
function getDateStringsInRange(start: Date, end: Date): string[] {
  const dates: string[] = [];
  let current = new Date(start);
  const endDate = new Date(end);

  while (current <= endDate) {
    dates.push(format(current, "yyyy-MM-dd"));
    current = addDays(current, 1);
  }

  return dates;
}


