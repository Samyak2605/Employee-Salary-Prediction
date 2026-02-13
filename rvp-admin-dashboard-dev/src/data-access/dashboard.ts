import { getDb } from "@/db";
import { farmVisits } from "@/db/schema/farms/farm-visits";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { subscriptionOrders } from "@/db/schema/orders/subscription-order";
import { subscriptionOrderDeliveries } from "@/db/schema/orders/subscription-order-deliveries";
import { farms } from "@/db/schema/suppliers/farms";
import { suppliers } from "@/db/schema/suppliers/suppliers";
import { userRequests } from "@/db/schema/users/user-requests";
import { users } from "@/db/schema/users/users";
import { vacations } from "@/db/schema/users/vacations";
import {
  and,
  between,
  count,
  desc,
  eq,
  gte,
  lte,
  notInArray,
  sql,
} from "drizzle-orm";
import { checkPermission } from "./admin";

export async function getTodaysDeliveries({
  from,
  to,
}: {
  from?: Date;
  to?: Date;
}) {
  await checkPermission("dashboard", "view");
  
  // Show only today's deliveries and next 3 days deliveries
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = from ?? today;
  // End date is 3 days from today (today + 3 days = 4 days total including today)
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 3);
  endDate.setHours(23, 59, 59, 999); // End of day
  const end = to ?? endDate;

  const db = await getDb();

  // Normal orders - filter by deliveryDate (not orderDate) for upcoming deliveries
  // Exclude only completed, cancelled, and failed orders (include pending orders with upcoming deliveries)
  const normalOrdersData = await db
    .select({
      id: normalOrders.id,
      orderDate: normalOrders.orderDate,
      userId: normalOrders.userId,
      address: normalOrders.address,
      orderTotal: normalOrders.orderTotal,
      name: normalOrders.name,
      mobile: normalOrders.mobile,
      status: normalOrders.status,
      deliveryDate: normalOrders.deliveryDate,
      type: sql<string>`'normal'`.as("type"),
    })
    .from(normalOrders)
    .where(
      and(
        sql`${normalOrders.deliveryDate} IS NOT NULL`,
        gte(normalOrders.deliveryDate, start),
        lte(normalOrders.deliveryDate, end),
        notInArray(normalOrders.status, [
          "failed",
          "cancelled",
          "completed",
        ]),
      ),
    )
    .orderBy(normalOrders.deliveryDate);

  // Subscription orders - use next deliveries (deliveryDate from subscriptionOrderDeliveries) instead of orderDate
  // CRITICAL: Only show orders where the ACTUAL next delivery (earliest future delivery >= today) is within date range
  // This ensures we don't show orders with past "next deliveries" like order 948
  
  // First, find the actual "next delivery" for each subscription order (earliest delivery >= today)
  const nextDeliverySubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      nextDeliveryDate: sql<string>`MIN(${subscriptionOrderDeliveries.deliveryDate})`.as("nextDeliveryDate"),
    })
    .from(subscriptionOrderDeliveries)
    .innerJoin(
      subscriptionOrders,
      eq(
        subscriptionOrderDeliveries.subscriptionOrderId,
        subscriptionOrders.id,
      ),
    )
    .where(
      and(
        // Only consider deliveries from today onwards (actual future deliveries)
        gte(subscriptionOrderDeliveries.deliveryDate, start),
        // Exclude orders that are completed, cancelled, failed, or pending
        notInArray(subscriptionOrders.status, [
          "pending",
          "failed",
          "cancelled",
          "completed",
          "shipped",
        ]),
        // Exclude deliveries that are completed, cancelled, shipped, or inactive
        notInArray(subscriptionOrderDeliveries.status, [
          "cancelled",
          "cancelled_by_user",
          "completed",
          "inactive",
          "shipped",
        ]),
      ),
    )
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("nextDeliveries");

  // Now get all deliveries for orders where the "next delivery" is within our date range
  const allSubscriptionDeliveries = await db
    .select({
      id: subscriptionOrders.id,
      orderDate: subscriptionOrders.orderDate,
      userId: subscriptionOrders.userId,
      address: subscriptionOrders.address,
      orderTotal: subscriptionOrders.orderTotal,
      name: subscriptionOrders.name,
      mobile: subscriptionOrders.mobile,
      status: subscriptionOrders.status, // Use order status, not delivery status, for consistency
      deliveryDate: subscriptionOrderDeliveries.deliveryDate,
      type: sql<string>`'subscription'`.as("type"),
    })
    .from(subscriptionOrderDeliveries)
    .innerJoin(
      subscriptionOrders,
      eq(
        subscriptionOrderDeliveries.subscriptionOrderId,
        subscriptionOrders.id,
      ),
    )
    .innerJoin(
      nextDeliverySubquery,
      eq(
        subscriptionOrderDeliveries.subscriptionOrderId,
        nextDeliverySubquery.subscriptionOrderId,
      ),
    )
    .where(
      and(
        // Only deliveries from today to next 3 days (inclusive)
        gte(subscriptionOrderDeliveries.deliveryDate, start),
        lte(subscriptionOrderDeliveries.deliveryDate, end),
        // CRITICAL: Only show orders where the "next delivery" is within our date range
        // Use SQL expression for subquery comparison (format dates as YYYY-MM-DD strings)
        sql`${nextDeliverySubquery.nextDeliveryDate} >= ${sql.raw(`'${start.toISOString().split('T')[0]}'`)}`,
        sql`${nextDeliverySubquery.nextDeliveryDate} <= ${sql.raw(`'${end.toISOString().split('T')[0]}'`)}`,
        // Exclude orders that are completed, cancelled, failed, or pending
        notInArray(subscriptionOrders.status, [
          "pending",
          "failed",
          "cancelled",
          "completed",
          "shipped",
        ]),
        // Exclude deliveries that are completed, cancelled, shipped, or inactive
        notInArray(subscriptionOrderDeliveries.status, [
          "cancelled",
          "cancelled_by_user",
          "completed",
          "inactive",
          "shipped",
        ]),
      ),
    )
    .orderBy(subscriptionOrderDeliveries.deliveryDate);

  // For each customer: limit to next 3 upcoming deliveries starting from today's date only
  const customerDeliveryMap = new Map<number, Array<typeof allSubscriptionDeliveries[0]>>();
  
  for (const delivery of allSubscriptionDeliveries) {
    const userId = delivery.userId;
    if (!customerDeliveryMap.has(userId)) {
      customerDeliveryMap.set(userId, []);
    }
    const customerDeliveries = customerDeliveryMap.get(userId)!;
    // Only add if we haven't reached 3 deliveries for this customer yet
    if (customerDeliveries.length < 3) {
      customerDeliveries.push(delivery);
    }
  }

  // Flatten the map to get the final subscription deliveries (max 3 per customer)
  const subscriptionOrdersData = Array.from(customerDeliveryMap.values()).flat();

  return { todayDeliveries: [...normalOrdersData, ...subscriptionOrdersData] };
}

export async function getTotalSummary({
  from,
  to,
}: {
  from?: Date;
  to?: Date;
} = {}) {
  await checkPermission("dashboard", "view");
  const db = await getDb();

  // Get deliveries data to count orders (same logic as getTodaysDeliveries)
  // Default to one month ago to today if no dates provided
  const start = from ?? (() => {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    return oneMonthAgo;
  })();
  const end = to ?? new Date();

  // Total customers filtered by onboardingDate (always use date range, even if default)
  const customerDateFilter = between(users.onboardingDate, start, end);

  const [customersSummary] = await db
    .select({
      count: count(users.id),
    })
    .from(users)
    .where(customerDateFilter);

  // Get customer breakdown by status (filtered by date range)
  const [activeCustomers] = await db
    .select({
      count: count(users.id),
    })
    .from(users)
    .where(
      and(eq(users.status, 1), customerDateFilter)
    );

  const [inactiveCustomers] = await db
    .select({
      count: count(users.id),
    })
    .from(users)
    .where(
      and(eq(users.status, 0), customerDateFilter)
    );

  // Normal orders from deliveries (same query as getTodaysDeliveries)
  const normalOrdersData = await db
    .select({
      id: normalOrders.id,
      orderTotal: normalOrders.orderTotal,
    })
    .from(normalOrders)
    .where(
      and(
        between(normalOrders.orderDate, start, end),
        notInArray(normalOrders.status, ["pending", "failed", "cancelled"]),
      ),
    );

  // Subscription orders from deliveries (same query as getTodaysDeliveries)
  // Use distinct to get unique orders (one order may have multiple deliveries)
  const subscriptionOrdersData = await db
    .selectDistinct({
      id: subscriptionOrders.id,
      orderTotal: subscriptionOrders.orderTotal,
    })
    .from(subscriptionOrderDeliveries)
    .innerJoin(
      subscriptionOrders,
      eq(
        subscriptionOrderDeliveries.subscriptionOrderId,
        subscriptionOrders.id,
      ),
    )
    .where(
      and(
        between(subscriptionOrders.orderDate, start, end),
        notInArray(subscriptionOrders.status, [
          "pending",
          "failed",
          "cancelled",
        ]),
      ),
    );

  // Calculate sales from orders in date range
  const normalOrdersSales = normalOrdersData.reduce(
    (sum, order) => sum + (Number(order.orderTotal) || 0),
    0,
  );
  const subscriptionOrdersSales = subscriptionOrdersData.reduce(
    (sum, order) => sum + (Number(order.orderTotal) || 0),
    0,
  );

  // Calculate AOV (Average Order Value)
  const normalOrdersCount = normalOrdersData.length;
  const subscriptionOrdersCount = subscriptionOrdersData.length;
  const aovNormal = normalOrdersCount > 0 ? normalOrdersSales / normalOrdersCount : 0;
  const aovSubscription = subscriptionOrdersCount > 0 ? subscriptionOrdersSales / subscriptionOrdersCount : 0;

  // Calculate previous period for delta comparison
  const periodDuration = end.getTime() - start.getTime();
  const previousPeriodStart = new Date(start.getTime() - periodDuration - 1);
  const previousPeriodEnd = new Date(start.getTime() - 1);

  // Previous period: Customers
  const previousCustomerDateFilter = between(users.onboardingDate, previousPeriodStart, previousPeriodEnd);
  const [previousCustomersSummary] = await db
    .select({
      count: count(users.id),
    })
    .from(users)
    .where(previousCustomerDateFilter);

  // Previous period: Normal orders
  const previousNormalOrdersData = await db
    .select({
      id: normalOrders.id,
      orderTotal: normalOrders.orderTotal,
    })
    .from(normalOrders)
    .where(
      and(
        between(normalOrders.orderDate, previousPeriodStart, previousPeriodEnd),
        notInArray(normalOrders.status, ["pending", "failed", "cancelled"]),
      ),
    );

  // Previous period: Subscription orders
  const previousSubscriptionOrdersData = await db
    .selectDistinct({
      id: subscriptionOrders.id,
      orderTotal: subscriptionOrders.orderTotal,
    })
    .from(subscriptionOrderDeliveries)
    .innerJoin(
      subscriptionOrders,
      eq(
        subscriptionOrderDeliveries.subscriptionOrderId,
        subscriptionOrders.id,
      ),
    )
    .where(
      and(
        between(subscriptionOrders.orderDate, previousPeriodStart, previousPeriodEnd),
        notInArray(subscriptionOrders.status, [
          "pending",
          "failed",
          "cancelled",
        ]),
      ),
    );

  // Calculate previous period sales
  const previousNormalOrdersSales = previousNormalOrdersData.reduce(
    (sum, order) => sum + (Number(order.orderTotal) || 0),
    0,
  );
  const previousSubscriptionOrdersSales = previousSubscriptionOrdersData.reduce(
    (sum, order) => sum + (Number(order.orderTotal) || 0),
    0,
  );
  const previousTotalSales = previousNormalOrdersSales + previousSubscriptionOrdersSales;
  const previousTotalOrders = previousNormalOrdersData.length + previousSubscriptionOrdersData.length;
  const previousNormalOrdersCount = previousNormalOrdersData.length;
  const previousSubscriptionOrdersCount = previousSubscriptionOrdersData.length;
  const previousAovNormal = previousNormalOrdersCount > 0 ? previousNormalOrdersSales / previousNormalOrdersCount : 0;
  const previousAovSubscription = previousSubscriptionOrdersCount > 0 ? previousSubscriptionOrdersSales / previousSubscriptionOrdersCount : 0;

  // Calculate deltas (percentage change)
  const calculateDelta = (current: number, previous: number): number | null => {
    if (previous === 0) return null;
    return ((current - previous) / previous) * 100;
  };

  const totalSales = normalOrdersSales + subscriptionOrdersSales;
  const totalOrders = normalOrdersCount + subscriptionOrdersCount;

  return {
    cardsData: {
      totalCustomers: customersSummary.count,
      customerBreakdown: {
        total: customersSummary.count,
        active: activeCustomers.count,
        inactive: inactiveCustomers.count,
      },
      totalSales,
      totalNormalOrder: normalOrdersCount,
      totalSubscriptionOrder: subscriptionOrdersCount,
      // AOV metrics
      aovNormal,
      aovSubscription,
      // Delta indicators
      deltas: {
        totalCustomers: calculateDelta(customersSummary.count, previousCustomersSummary.count),
        totalSales: calculateDelta(totalSales, previousTotalSales),
        totalOrders: calculateDelta(totalOrders, previousTotalOrders),
        totalNormalOrder: calculateDelta(normalOrdersCount, previousNormalOrdersCount),
        totalSubscriptionOrder: calculateDelta(subscriptionOrdersCount, previousSubscriptionOrdersCount),
        aovNormal: calculateDelta(aovNormal, previousAovNormal),
        aovSubscription: calculateDelta(aovSubscription, previousAovSubscription),
      },
    },
  };
}

export async function getFarmVisits() {
  await checkPermission("dashboard", "view");
  const db = await getDb();

  const result = await db
    .select({
      id: farmVisits.id,
      supplier: suppliers.name,
      customer: users.name,
      farmName: farms.farmName,
      visitDatetime: farmVisits.visitDatetime,
      visitPurpose: farmVisits.visitPurpose,
      comments: farmVisits.comments,
      rating: farmVisits.rating,
      status: farmVisits.status,
    })
    .from(farmVisits)
    .innerJoin(suppliers, eq(farmVisits.supplierId, suppliers.id))
    .innerJoin(users, eq(farmVisits.userId, users.id))
    .innerJoin(farms, eq(farmVisits.farmId, farms.id))
    .orderBy(desc(farmVisits.visitDatetime));

  return { farmVisits: result };
}

export async function getMilkTestRequests() {
  await checkPermission("dashboard", "view");
  const db = await getDb();

  const result = await db
    .select({
      id: userRequests.id,
      scheduledDate: userRequests.scheduledDate,
      name: users.name,
      mobile: users.mobile,
      requestDetails: userRequests.requestDetails,
      requestStatus: userRequests.requestStatus,
    })
    .from(userRequests)
    .innerJoin(users, eq(userRequests.userId, users.id))
    .where(eq(userRequests.requestType, "milk_testing"))
    .orderBy(desc(userRequests.createdAt));

  return { milkTestRequests: result };
}

export async function getVacationHistory() {
  await checkPermission("dashboard", "view");
  const db = await getDb();

  const result = await db
    .select({
      id: vacations.id,
      vacationDates: vacations.vacationDates,
      startDate: vacations.startDate,
      endDate: vacations.endDate,
      reason: vacations.reason,
      isEnd: vacations.isEnd,
      status: vacations.status,
      name: users.name,
      mobile: users.mobile,
    })
    .from(vacations)
    .innerJoin(users, eq(vacations.userId, users.id))
    .orderBy(desc(vacations.createdAt));

  return { vacationHistory: result };
}

export async function getActiveVacationsToday() {
  await checkPermission("dashboard", "view");
  const db = await getDb();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString().split("T")[0];

  const result = await db
    .select({
      count: count(vacations.id),
    })
    .from(vacations)
    .where(
      and(
        sql`${vacations.startDate} <= ${sql.raw(`'${todayString}'`)}`,
        sql`${vacations.endDate} >= ${sql.raw(`'${todayString}'`)}`,
        eq(vacations.status, "scheduled"),
        eq(vacations.isEnd, 0),
      ),
    );

  return { activeVacationsToday: result[0]?.count || 0 };
}
