import {
  getAllWalletTransactions,
  getAllWalletTransactionsParams,
} from "@/data-access/wallet";
import { SortingOrder } from "@/types/order";
import { NextRequest, NextResponse } from "next/server";

type WalletSortOptions = "id" | "name" | "message" | "status" | "amount" | "created";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit") ?? 20);
  const page = Number(searchParams.get("page") ?? 1);

  const sortBy = (searchParams.get("sort_by") ?? "id") as WalletSortOptions;
  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;

  const status = searchParams.get("status") as "all" | "credit" | "debit" | null;
  const search = searchParams.get("search");
  const dateRange = searchParams.get("dateRange") as
    | "all"
    | "today"
    | "last7days"
    | "thismonth"
    | null;
  const minAmount = searchParams.get("minAmount")
    ? Number(searchParams.get("minAmount"))
    : null;
  const maxAmount = searchParams.get("maxAmount")
    ? Number(searchParams.get("maxAmount"))
    : null;

  const params: getAllWalletTransactionsParams = {
    limit,
    page,
    sortBy,
    sort,
    status: status || "all",
    dateRange: dateRange || "all",
    minAmount,
    maxAmount,
  };

  if (search) params.search = search;

  try {
    const result = await getAllWalletTransactions(params);
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching wallet transactions:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch wallet transactions";
    
    // Check if it's a permission error
    if (errorMessage.includes("permission")) {
      return NextResponse.json(
        {
          error: errorMessage,
          success: false,
        },
        { status: 403 },
      );
    }
    
    return NextResponse.json(
      {
        error: errorMessage,
        success: false,
      },
      { status: 500 },
    );
  }
}

