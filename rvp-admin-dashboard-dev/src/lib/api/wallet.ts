export interface WalletTransaction {
  id: number;
  uid: number;
  name: string;
  message: string;
  status: "credit" | "debit";
  amount: number;
  created: Date | string;
}

export interface WalletTransactionsResponse {
  data: {
    transactions: WalletTransaction[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  success: boolean;
}

export async function fetchWalletTransactions(
  page: number = 1,
  limit: number = 20,
  search?: string,
  status?: "all" | "credit" | "debit",
  dateRange?: "all" | "today" | "last7days" | "thismonth",
  minAmount?: string,
  maxAmount?: string,
  sortBy?: string,
  sort?: string,
): Promise<WalletTransactionsResponse> {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", limit.toString());
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  if (dateRange) params.set("dateRange", dateRange);
  if (minAmount) params.set("minAmount", minAmount);
  if (maxAmount) params.set("maxAmount", maxAmount);
  if (sortBy) params.set("sort_by", sortBy);
  if (sort) params.set("sort", sort);

  const response = await fetch(`/api/wallet?${params.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch wallet transactions");
  }
  return data;
}

export interface UserWalletTransaction extends WalletTransaction {
  previousBalance: number;
}

export interface UserWalletDetails {
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
    walletBalance: number;
  };
  transactions: UserWalletTransaction[];
  totalTransactions: number;
}

export async function fetchUserWalletDetails(
  userId: number,
  page: number = 1,
  limit: number = 10,
): Promise<{ success: boolean; data: UserWalletDetails }> {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", limit.toString());

  const response = await fetch(`/api/wallet/user/${userId}?${params.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch user wallet details");
  }
  return data;
}

