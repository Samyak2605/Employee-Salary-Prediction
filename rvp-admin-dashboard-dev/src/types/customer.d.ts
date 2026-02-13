export type SortKey =
  | "id"
  | "name"
  | "mobile"
  | "orders"
  | "onboardingDate"
  | "status";
export type SortDir = "asc" | "desc";
export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "failed";
export type CustomerStatus = 1 | 0;

export type Customer = {
  id: number;
  name: string;
  mobile: string;
  email?: string | null;
  avatarUrl?: string | null;
  referredBy?: {
    userId: number;
    name: string;
  } | null;
  onboardingDate: string;
  status: CustomerStatus;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string | null;
};

export type CustomerProfile = Customer & {
  gender?: string | null;
  dob?: string | null;
  lastActiveAt?: string | null;
  address?: {
    city?: string | null;
    state?: string | null;
    pincode?: string | null;
  };
};

export type CustomerOrder = {
  id: string;
  customerId: number;
  amount: number;
  paymentMethod: "COD" | "UPI" | "Card";
  status: "delivered" | "pending" | "cancelled";
  createdAt: string;
  category: string;
};

export type CustomerAnalyticsDTO = {
  statusDistribution: {
    name: "Delivered" | "Pending" | "Cancelled";
    value: number;
  }[];
  monthlyOrders: { month: string; orders: number }[];
  categorySpend: { category: string; amount: number }[];
};

export type ApiCustomerDetail = {
  profile: CustomerProfile;
  summary: {
    totalOrders: number;
    totalSpent: number;
    averageOrderValue: number;
    lastOrderDate: string | null;
    topCategories: string[];
  };
  orders: CustomerOrder[];
  analytics: CustomerAnalyticsDTO;
  activity: { type: string; at: string }[];
};

export type ApiCustomersResponse = {
  data: Customer[];
  total: number;
  page: number;
  pageSize: number;
  totals: { total: number; active: number; newThisMonth: number };
};
