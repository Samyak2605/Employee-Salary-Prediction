import "server-only";

import { getDb } from "@/db";
import { walletReport } from "@/db/schema/wallet/wallet";
import { users } from "@/db/schema/users/users";
import { checkPermission } from "./admin";
import { orderWithNullsLast } from "./drizzle-utils";
import { and, count, eq, gte, like, lte, or, sql } from "drizzle-orm";

export interface getAllWalletTransactionsParams {
  limit?: number;
  page?: number;
  search?: string | null;
  status?: "all" | "credit" | "debit" | null;
  dateRange?: "all" | "today" | "last7days" | "thismonth" | null;
  minAmount?: number | null;
  maxAmount?: number | null;
  sortBy?: "id" | "name" | "message" | "status" | "amount" | "created";
  sort?: "asc" | "desc";
}

export async function getAllWalletTransactions({
  limit = 20,
  page = 1,
  search,
  status,
  dateRange,
  minAmount,
  maxAmount,
  sortBy = "id",
  sort = "desc",
}: getAllWalletTransactionsParams) {
  await checkPermission("wallet", "view");

  const offset = (page - 1) * limit;
  const conditions = [];

  // Search filter (search in ID, user name, or message)
  if (search) {
    const searchConditions = [
      like(users.name, `%${search}%`),
      like(walletReport.message, `%${search}%`)
    ];
    
    // If search is a number, also search by wallet transaction ID
    const searchAsNumber = parseInt(search, 10);
    if (!isNaN(searchAsNumber)) {
      searchConditions.push(eq(walletReport.id, searchAsNumber));
    }
    
    conditions.push(or(...searchConditions));
  }

  // Status filter (credit/debit)
  if (status && status !== "all") {
    conditions.push(eq(walletReport.status, status));
  }

  // Date range filter
  if (dateRange && dateRange !== "all") {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let startDate: Date;

    switch (dateRange) {
      case "today":
        startDate = today;
        break;
      case "last7days":
        startDate = new Date(today);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "thismonth":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    conditions.push(
      and(
        gte(walletReport.createdAt, startDate),
        lte(walletReport.createdAt, now)
      )
    );
  }

  // Amount range filters
  if (minAmount !== null && minAmount !== undefined) {
    conditions.push(gte(walletReport.amt, minAmount));
  }

  if (maxAmount !== null && maxAmount !== undefined) {
    conditions.push(lte(walletReport.amt, maxAmount));
  }

  const db = await getDb();
  
  // Build orderBy based on sortBy
  const orderBy: Record<string, any> = {
    id: walletReport.id,
    name: users.name,
    message: walletReport.message,
    status: walletReport.status,
    amount: walletReport.amt,
    created: walletReport.createdAt,
  };

  try {
    const result = await db
      .select({
        id: walletReport.id,
        uid: walletReport.uid,
        name: users.name,
        message: walletReport.message,
        status: walletReport.status,
        amount: walletReport.amt,
        created: walletReport.createdAt,
      })
      .from(walletReport)
      .innerJoin(users, eq(walletReport.uid, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(orderWithNullsLast(orderBy[sortBy], sort))
      .offset(offset)
      .limit(limit);

    const countResult = await db
      .select({ count: count(walletReport.id) })
      .from(walletReport)
      .innerJoin(users, eq(walletReport.uid, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    const itemCount = countResult[0]?.count ?? 0;

    const totalPages = Math.ceil(itemCount / limit);
    const pagination = {
      totalPages,
      currentPage: page,
      totalItems: itemCount,
      hasMore: page < totalPages,
    };

    return { transactions: result, pagination };
  } catch (error) {
    console.error("Error fetching wallet transactions:", error);
    throw error;
  }
}

export interface getUserWalletDetailsParams {
  userId: number;
  limit?: number;
  page?: number;
}

export async function getUserWalletDetails({
  userId,
  limit = 10,
  page = 1,
}: getUserWalletDetailsParams) {
  await checkPermission("wallet", "view");

  const offset = (page - 1) * limit;
  const db = await getDb();

  try {
    // Get user info with wallet balance
    const userResult = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.mobile,
        walletBalance: users.wallet,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userResult || userResult.length === 0) {
      throw new Error("User not found");
    }

    const user = userResult[0];

    // Get user's wallet transactions
    const transactionsRaw = await db
      .select({
        id: walletReport.id,
        uid: walletReport.uid,
        name: users.name,
        message: walletReport.message,
        status: walletReport.status,
        amount: walletReport.amt,
        created: walletReport.createdAt,
      })
      .from(walletReport)
      .innerJoin(users, eq(walletReport.uid, users.id))
      .where(eq(walletReport.uid, userId))
      .orderBy(orderWithNullsLast(walletReport.createdAt, "desc"))
      .offset(offset)
      .limit(limit);

    // Get all transactions (newest first) to calculate previous balance
    const allTransactions = await db
      .select({
        id: walletReport.id,
        status: walletReport.status,
        amount: walletReport.amt,
      })
      .from(walletReport)
      .where(eq(walletReport.uid, userId))
      .orderBy(orderWithNullsLast(walletReport.createdAt, "desc"));

    // Calculate previous balance for each transaction
    // Start from current balance and work backwards
    let balanceAfter = Number(user.walletBalance) || 0;
    const previousBalanceMap = new Map<number, number>();

    for (const tx of allTransactions) {
      // Calculate previous balance (what was balance BEFORE this transaction)
      let previousBalance: number;
      if (tx.status.toLowerCase() === "credit") {
        previousBalance = balanceAfter - tx.amount;
      } else {
        previousBalance = balanceAfter + tx.amount;
      }
      
      // Store previous balance for this transaction
      previousBalanceMap.set(tx.id, previousBalance);
      
      // Move to the next older transaction (balanceAfter becomes what was before this one)
      balanceAfter = previousBalance;
    }

    // Add previousBalance to transactions
    const transactions = transactionsRaw.map((tx) => ({
      ...tx,
      previousBalance: previousBalanceMap.get(tx.id) ?? 0,
    }));

    // Get total count
    const countResult = await db
      .select({ count: count(walletReport.id) })
      .from(walletReport)
      .where(eq(walletReport.uid, userId));

    const totalTransactions = countResult[0]?.count ?? 0;

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        walletBalance: Number(user.walletBalance) || 0,
      },
      transactions,
      totalTransactions,
    };
  } catch (error) {
    console.error("Error fetching user wallet details:", error);
    throw error;
  }
}

