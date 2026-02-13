import "server-only";

import { getDb } from "@/db";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { subscriptionOrders } from "@/db/schema/orders/subscription-order";
import { users } from "@/db/schema/users/users";
import { maxDate, minDate } from "@/lib/date";
import {
  and,
  count,
  eq,
  gte,
  inArray,
  like,
  lte,
  max,
  min,
  or,
  sum
} from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { verifySession, checkPermission } from "./admin";
import { orderWithNullsLast } from "./drizzle-utils";

interface getUsersParams {
  limit?: number;
  page?: number;
  search?: string | null;
  status?: number | null;
  onboardFrom?: Date | null;
  onboardTo?: Date | null;
  sort?: "asc" | "desc";
  sortBy?: "id" | "name" | "status" | "onboardingDate";
}

export async function getCustomers({
  limit = 20,
  page = 1,
  search,
  status,
  onboardFrom,
  onboardTo,
  sort = "desc",
  sortBy = "onboardingDate",
}: getUsersParams) {
  await checkPermission("customers", "view");

  const conditions = [];
  const offset = (page - 1) * limit;

  // Search filter (search in ID, name, or mobile)
  if (search) {
    const searchConditions = [
      like(users.name, `%${search}%`),
      like(users.mobile, `%${search}%`)
    ];
    
    // If search is a number, also search by customer ID
    const searchAsNumber = parseInt(search, 10);
    if (!isNaN(searchAsNumber)) {
      searchConditions.push(eq(users.id, searchAsNumber));
    }
    
    conditions.push(or(...searchConditions));
  }
  if (status !== null && status !== undefined) {
    conditions.push(eq(users.status, status));
  }
  if (onboardFrom) {
    conditions.push(gte(users.onboardingDate, onboardFrom));
  }
  if (onboardTo) {
    conditions.push(lte(users.onboardingDate, onboardTo));
  }

  const referrers = alias(users, "referrers");

  const db = await getDb();
  const customers = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      mobile: users.mobile,
      status: users.status,
      referredBy: {
        userId: referrers.id,
        name: referrers.name,
      },
      onboardingDate: users.onboardingDate,
    })
    .from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .leftJoin(referrers, eq(users.referredBy, referrers.referralCode))
    .orderBy(orderWithNullsLast(users[sortBy], sort))
    .offset(offset)
    .limit(limit);

  const [{ count: itemCount }] = await db
    .select({ count: count(users.id) })
    .from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { customers, pagination };
}

export async function getSingleCustomeDetails(customerId: number) {
  await checkPermission("customers", "view");
  
  const db = await getDb();

  const personalDetails = await db
    .select({
      name: users.name,
      mobile: users.mobile,
      email: users.email,
      status: users.status,
      onboardingDate: users.onboardingDate,
    })
    .from(users)
    .where(eq(users.id, customerId));

  const [normalOrderSummary] = await db
    .select({
      totalOrders: count(normalOrders.id),
      totalOrderValue: sum(normalOrders.orderTotal),
      firstOrderDate: min(normalOrders.orderDate),
      lastOrderDate: max(normalOrders.orderDate),
    })
    .from(normalOrders)
    .where(and(eq(normalOrders.userId, customerId)));

  const [subscriptionOrderSummary] = await db
    .select({
      totalOrders: count(subscriptionOrders.id),
      totalOrderValue: sum(subscriptionOrders.orderTotal),
      firstOrderDate: min(subscriptionOrders.orderDate),
      lastOrderDate: max(subscriptionOrders.orderDate),
    })
    .from(subscriptionOrders)
    .where(and(eq(subscriptionOrders.userId, customerId)));

  const userNormalOrders = await db
    .select({
      id: normalOrders.id,
      status: normalOrders.status,
      orderDate: normalOrders.orderDate,
      orderTotal: normalOrders.orderTotal,
    })
    .from(normalOrders)
    .where(eq(normalOrders.userId, customerId));

  const userSubscriptionOrders = await db
    .select({
      id: subscriptionOrders.id,
      status: subscriptionOrders.status,
      orderDate: subscriptionOrders.orderDate,
      orderTotal: subscriptionOrders.orderTotal,
    })
    .from(subscriptionOrders)
    .where(eq(subscriptionOrders.userId, customerId));

  const userData = {
    details: personalDetails,
    orderSummary: {
      totalOrders:
        normalOrderSummary.totalOrders + subscriptionOrderSummary.totalOrders,
      totalOrderValue:
        Number(normalOrderSummary.totalOrderValue) +
        Number(subscriptionOrderSummary.totalOrderValue),
      firstOrderDate: minDate(
        normalOrderSummary.firstOrderDate,
        subscriptionOrderSummary.firstOrderDate,
      ),
      lastOrderDate: maxDate(
        normalOrderSummary.lastOrderDate,
        subscriptionOrderSummary.lastOrderDate,
      ),
    },
    orders: [...userNormalOrders, ...userSubscriptionOrders].sort(
      (order1, order2) =>
        order1.orderDate.getTime() - order2.orderDate.getTime(),
    ),
  };

  return userData;
}

/**
 * Get all customers with order statistics for bulk messaging
 * This function fetches all active customers with their complete data
 */
export async function getAllCustomersForMessaging() {
  await checkPermission("customers", "view");
  
  const db = await getDb();
  const referrers = alias(users, "referrers");

  // Get all active customers (status = 1) with basic info
  const allCustomers = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      mobile: users.mobile,
      status: users.status,
      referredBy: {
        userId: referrers.id,
        name: referrers.name,
      },
      onboardingDate: users.onboardingDate,
    })
    .from(users)
    .where(eq(users.status, 1)) // Only active customers
    .leftJoin(referrers, eq(users.referredBy, referrers.referralCode));

  // Get order statistics for all customers
  const customerIds = allCustomers.map(c => c.id);
  
  // If no customers, return empty array
  if (customerIds.length === 0) {
    return [];
  }
  
  // Get normal order stats
  const normalOrderStats = await db
    .select({
      userId: normalOrders.userId,
      totalOrders: count(normalOrders.id),
      totalSpent: sum(normalOrders.orderTotal),
      lastOrderDate: max(normalOrders.orderDate),
    })
    .from(normalOrders)
    .where(inArray(normalOrders.userId, customerIds))
    .groupBy(normalOrders.userId);

  // Get subscription order stats
  const subscriptionOrderStats = await db
    .select({
      userId: subscriptionOrders.userId,
      totalOrders: count(subscriptionOrders.id),
      totalSpent: sum(subscriptionOrders.orderTotal),
      lastOrderDate: max(subscriptionOrders.orderDate),
    })
    .from(subscriptionOrders)
    .where(inArray(subscriptionOrders.userId, customerIds))
    .groupBy(subscriptionOrders.userId);

  // Combine order stats by userId
  const orderStatsMap = new Map<number, { totalOrders: number; totalSpent: number; lastOrderDate: Date | null }>();
  
  normalOrderStats.forEach(stat => {
    const existing = orderStatsMap.get(stat.userId) || { totalOrders: 0, totalSpent: 0, lastOrderDate: null };
    orderStatsMap.set(stat.userId, {
      totalOrders: existing.totalOrders + Number(stat.totalOrders || 0),
      totalSpent: existing.totalSpent + Number(stat.totalSpent || 0),
      lastOrderDate: maxDate(existing.lastOrderDate, stat.lastOrderDate),
    });
  });

  subscriptionOrderStats.forEach(stat => {
    const existing = orderStatsMap.get(stat.userId) || { totalOrders: 0, totalSpent: 0, lastOrderDate: null };
    orderStatsMap.set(stat.userId, {
      totalOrders: existing.totalOrders + Number(stat.totalOrders || 0),
      totalSpent: existing.totalSpent + Number(stat.totalSpent || 0),
      lastOrderDate: maxDate(existing.lastOrderDate, stat.lastOrderDate),
    });
  });

  // Combine customer data with order stats
  const customersWithStats = allCustomers.map(customer => {
    const stats = orderStatsMap.get(customer.id) || { totalOrders: 0, totalSpent: 0, lastOrderDate: null };
    
    return {
      id: customer.id,
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      status: customer.status as 1,
      referredBy: customer.referredBy,
      onboardingDate: customer.onboardingDate ? customer.onboardingDate.toISOString() : new Date().toISOString(),
      totalOrders: stats.totalOrders,
      totalSpent: Number(stats.totalSpent),
      lastOrderDate: stats.lastOrderDate ? stats.lastOrderDate.toISOString() : null,
    };
  });

  return customersWithStats;
}
