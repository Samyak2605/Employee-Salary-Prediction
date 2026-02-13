import type { Customer } from "@/types/customer";

/**
 * Get all available customer field keys that can be used for variable mapping
 * This is dynamically generated from the Customer type
 */
export function getCustomerFieldKeys(): string[] {
  // Base fields from Customer type
  const baseFields = [
    "id",
    "name",
    "mobile",
    "email",
    "status",
    "onboardingDate",
    "totalOrders",
    "totalSpent",
    "lastOrderDate",
  ];

  // Nested fields (accessed via dot notation or special handling)
  const nestedFields = [
    "referredBy.name", // Access nested referredBy.name
    "referredBy.userId", // Access nested referredBy.userId
  ];

  return [...baseFields, ...nestedFields];
}

/**
 * Get a human-readable label for a customer field
 */
export function getCustomerFieldLabel(fieldKey: string): string {
  const labelMap: Record<string, string> = {
    id: "Customer ID",
    name: "Name",
    mobile: "Mobile Number",
    email: "Email",
    status: "Status",
    onboardingDate: "Onboarding Date",
    totalOrders: "Total Orders",
    totalSpent: "Total Spent",
    lastOrderDate: "Last Order Date",
    "referredBy.name": "Referred By (Name)",
    "referredBy.userId": "Referred By (User ID)",
  };

  return labelMap[fieldKey] || fieldKey;
}

/**
 * Extract value from customer object using field key
 * Supports nested fields like "referredBy.name"
 */
export function getCustomerFieldValue(
  customer: Customer,
  fieldKey: string,
): string | null {
  if (!customer) return null;

  // Handle nested fields
  if (fieldKey.includes(".")) {
    const [parent, child] = fieldKey.split(".");
    const parentValue = (customer as any)[parent];

    if (!parentValue) return null;

    if (typeof parentValue === "object") {
      return parentValue[child]?.toString() || null;
    }

    return null;
  }

  // Handle direct fields
  const value = (customer as any)[fieldKey];

  if (value === null || value === undefined) {
    return null;
  }

  // Format dates
  if (fieldKey === "onboardingDate" || fieldKey === "lastOrderDate") {
    if (value) {
      try {
        return new Date(value).toLocaleDateString();
      } catch {
        return value.toString();
      }
    }
    return null;
  }

  // Format status
  if (fieldKey === "status") {
    return value === 1 ? "Active" : "Inactive";
  }

  // Format numbers
  if (fieldKey === "totalOrders" || fieldKey === "totalSpent") {
    return value?.toString() || "0";
  }

  return value.toString();
}
