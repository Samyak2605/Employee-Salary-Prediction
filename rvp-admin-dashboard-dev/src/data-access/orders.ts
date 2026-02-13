import "server-only";

import { getDb } from "@/db";
import { cities } from "@/db/schema/location/city";
import { normalOrderProducts } from "@/db/schema/orders/normal-order-products";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { subscriptionOrders } from "@/db/schema/orders/subscription-order";
import { subscriptionOrderDeliveries } from "@/db/schema/orders/subscription-order-deliveries";
import { subscriptionOrderProducts } from "@/db/schema/orders/subscription-order-products";
import { addresses } from "@/db/schema/users/addresses";
import { users } from "@/db/schema/users/users";
import { formatAddress, FormatAddressParams } from "@/lib/address";
import { OrderSortOptions, OrderStatus, SortingOrder } from "@/types/order";
import { and, count, eq, inArray, like, or, sql, SQL } from "drizzle-orm";
import type { MySqlColumn } from "drizzle-orm/mysql-core";
import { checkPermission } from "./admin";
import { orderWithNullsLast } from "./drizzle-utils";

interface getOrdersParams {
  limit?: number;
  page?: number;
  search?: string | null;
  status?: OrderStatus;
  sortBy?: OrderSortOptions;
  sort?: SortingOrder;
}

export async function getNormalOrders({
  limit = 20,
  page = 1,
  search,
  status,
  sortBy = "orderDate",
  sort = "desc",
}: getOrdersParams) {
  await checkPermission("orders", "view");

  const offset = (page - 1) * limit;
  const conditions = [];

  if (search) {
    const searchConditions = [
      like(normalOrders.name, `%${search}%`),
      like(normalOrders.mobile, `%${search}%`),
      like(normalOrders.address, `%${search}%`),
    ];
    // If search is a number, also search by order ID
    const searchAsNumber = parseInt(search, 10);
    if (!isNaN(searchAsNumber)) {
      searchConditions.push(eq(normalOrders.id, searchAsNumber));
    }
    conditions.push(or(...searchConditions));
  }
  if (status) {
    conditions.push(eq(normalOrders.status, status));
  }

  const db = await getDb();

  // Subquery for product count
  const productCountSubquery = db
    .select({
      orderId: normalOrderProducts.orderId,
      count: count(normalOrderProducts.productId).as("productCount"),
    })
    .from(normalOrderProducts)
    .groupBy(normalOrderProducts.orderId)
    .as("productCounts");

  // Main query
  const ordersResult = await db
    .select({
      id: normalOrders.id,
      name: sql`COALESCE(${users.name}, ${normalOrders.name})`,
      mobile: sql`COALESCE(${users.mobile}, ${normalOrders.mobile})`,
      status: normalOrders.status,
      address: {
        city: addresses.city,
        floor: addresses.floor,
        pincode: addresses.pincode,
        building: addresses.building,
        locality: addresses.locality,
        landmark: addresses.landmark,
        formatted: addresses.formatted,
        houseNumber: addresses.houseNumber,
      },
      fallbackAddress: normalOrders.address,
      orderDate: normalOrders.orderDate,
      orderTotal: normalOrders.orderTotal,
      deliveryDate: normalOrders.deliveryDate,
      commentReject: normalOrders.commentReject,
      numberOfProducts: sql<number>`COALESCE(${productCountSubquery.count}, 0)`,
      couponId: normalOrders.couponId,
      couponAmount: normalOrders.couponAmount,
      transactionId: normalOrders.transactionId,
      paymentMethodId: normalOrders.paymentMethodId,
      deliveryCharges: normalOrders.deliveryCharge,
    })
    .from(normalOrders)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .leftJoin(users, eq(normalOrders.userId, users.id))
    .leftJoin(addresses, eq(normalOrders.deliveryAddressId, addresses.id))
    .leftJoin(
      productCountSubquery,
      eq(normalOrders.id, productCountSubquery.orderId),
    )
    .limit(limit)
    .offset(offset)
    .orderBy(orderWithNullsLast(normalOrders[sortBy], sort));

  // Get products for these orders
  const orderIds = ordersResult.map((order) => order.id);

  const products =
    orderIds.length > 0
      ? await db
          .select()
          .from(normalOrderProducts)
          .where(inArray(normalOrderProducts.orderId, orderIds))
      : [];

  // Combine
  const ordersWithProducts = ordersResult.map((order) => ({
    ...order,
    products: products.filter((p) => p.orderId === order.id),
    address:
      order.address !== null
        ? formatAddress(order.address as FormatAddressParams)
        : order.fallbackAddress,
    couponDiscount: order.couponAmount,
    paymentMethod: order.paymentMethodId ? String(order.paymentMethodId) : undefined,
    transactionId: order.transactionId || undefined,
  }));

  // Count
  const [{ count: itemCount }] = await db
    .select({ count: count(normalOrders.id) })
    .from(normalOrders)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { orders: ordersWithProducts, pagination };
}

export async function getSubscriptionOrders({
  limit = 20,
  page = 1,
  search,
  sortBy = "orderDate",
  status,
  sort = "desc",
}: getOrdersParams) {
  await checkPermission("orders", "view");

  const offset = (page - 1) * limit;
  const conditions = [];

  if (search) {
    const searchConditions = [
      like(subscriptionOrders.name, `%${search}%`),
      like(subscriptionOrders.mobile, `%${search}%`),
      like(subscriptionOrders.address, `%${search}%`),
    ];
    // If search is a number, also search by order ID
    const searchAsNumber = parseInt(search, 10);
    if (!isNaN(searchAsNumber)) {
      searchConditions.push(eq(subscriptionOrders.id, searchAsNumber));
    }
    conditions.push(or(...searchConditions));
  }
  if (status) {
    conditions.push(eq(subscriptionOrders.status, status));
  }

  const db = await getDb();

  // Subquery for product count
  const productCountSubquery = db
    .select({
      orderId: subscriptionOrderProducts.orderId,
      count: count(subscriptionOrderProducts.productId).as("productCount"),
    })
    .from(subscriptionOrderProducts)
    .groupBy(subscriptionOrderProducts.orderId)
    .as("productCounts");

  const deliveryCountSubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      deliveryCount: sql<number>`COUNT(*)`.as("deliveryCount"),
    })
    .from(subscriptionOrderDeliveries)
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("deliveryCounts");

  const deliveryDatesSubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      deliveryDates:
        sql<string>`JSON_ARRAYAGG(${subscriptionOrderDeliveries.deliveryDate})`.as(
          "deliveryDates",
        ),
      deliveries: sql<string>`JSON_ARRAYAGG(JSON_OBJECT(
        'deliveryDate', ${subscriptionOrderDeliveries.deliveryDate},
        'status', ${subscriptionOrderDeliveries.status},
        'updatedAt', ${subscriptionOrderDeliveries.updatedAt}
      ))`.as("deliveries"),
    })
    .from(subscriptionOrderDeliveries)
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("deliveryDates");

  // Subquery for first delivery date (for sorting)
  const firstDeliveryDateSubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      firstDeliveryDate: sql<string>`MIN(${subscriptionOrderDeliveries.deliveryDate})`.as("firstDeliveryDate"),
    })
    .from(subscriptionOrderDeliveries)
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("firstDeliveryDates");

  // Define orderBy with SQL expressions for COALESCE fields (after subqueries are created)
  const orderBy: Record<string, MySqlColumn | SQL> = {
    id: subscriptionOrders.id,
    name: sql`COALESCE(${users.name}, ${subscriptionOrders.name})`,
    mobile: sql`COALESCE(${users.mobile}, ${subscriptionOrders.mobile})`,
    orderDate: subscriptionOrders.orderDate,
    orderTotal: subscriptionOrders.orderTotal,
    deliveryDate: sql`${firstDeliveryDateSubquery.firstDeliveryDate}`,
    status: subscriptionOrders.status,
  };

  // Main query
  const ordersResult = await db
    .select({
      id: subscriptionOrders.id,
      name: sql`COALESCE(${users.name}, ${subscriptionOrders.name})`,
      mobile: sql`COALESCE(${users.mobile}, ${subscriptionOrders.mobile})`,
      status: subscriptionOrders.status,
      address: {
        city: addresses.city,
        floor: addresses.floor,
        pincode: addresses.pincode,
        building: addresses.building,
        locality: addresses.locality,
        landmark: addresses.landmark,
        formatted: addresses.formatted,
        houseNumber: addresses.houseNumber,
      },
      fallbackAddress: subscriptionOrders.address,
      orderDate: subscriptionOrders.orderDate,
      orderTotal: subscriptionOrders.orderTotal,
      commentReject: subscriptionOrders.commentReject,
      deliveryCount: sql<number>`COALESCE(${deliveryCountSubquery.deliveryCount}, 1 )`,
      deliveryDates: sql<string>`COALESCE(${deliveryDatesSubquery.deliveryDates}, JSON_ARRAY())`,
      numberOfProducts: sql<number>`COALESCE(${productCountSubquery.count}, 0)`,
      deliveries: sql<string>`COALESCE(${deliveryDatesSubquery.deliveries}, JSON_ARRAY())`,
      couponId: subscriptionOrders.couponId,
      couponAmount: subscriptionOrders.couponAmt,
      transactionId: subscriptionOrders.transId,
      paymentMethodId: subscriptionOrders.paymentMethodId,
      deliveryCharges: subscriptionOrders.deliveryCharge,
    })
    .from(subscriptionOrders)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .leftJoin(
      productCountSubquery,
      eq(subscriptionOrders.id, productCountSubquery.orderId),
    )
    .leftJoin(
      deliveryCountSubquery,
      eq(deliveryCountSubquery.subscriptionOrderId, subscriptionOrders.id),
    )
    .leftJoin(
      deliveryDatesSubquery,
      eq(deliveryDatesSubquery.subscriptionOrderId, subscriptionOrders.id),
    )
    .leftJoin(
      firstDeliveryDateSubquery,
      eq(firstDeliveryDateSubquery.subscriptionOrderId, subscriptionOrders.id),
    )
    .leftJoin(addresses, eq(addresses.id, subscriptionOrders.deliveryAddressId))
    .leftJoin(cities, eq(cities.id, addresses.cityId))
    .leftJoin(users, eq(subscriptionOrders.userId, users.id))
    .limit(limit)
    .offset(offset)
    .orderBy(orderBy[sortBy] ? orderWithNullsLast(orderBy[sortBy], sort) : sql`${subscriptionOrders.id} DESC`);

  // Get products for these orders
  const orderIds = ordersResult.map((order) => order.id);

  const products =
    orderIds.length > 0
      ? await db
          .select()
          .from(subscriptionOrderProducts)
          .where(inArray(subscriptionOrderProducts.orderId, orderIds))
      : [];

  // Combine
  const ordersWithProducts = ordersResult.map((order) => ({
    ...order,
    products: products.filter((p) => p.orderId === order.id),
    address:
      order.address !== null
        ? formatAddress(order.address as FormatAddressParams)
        : order.fallbackAddress,
    couponDiscount: order.couponAmount,
    paymentMethod: order.paymentMethodId ? String(order.paymentMethodId) : undefined,
    transactionId: order.transactionId || undefined,
  }));

  // Count
  const [{ count: itemCount }] = await db
    .select({ count: count(subscriptionOrders.id) })
    .from(subscriptionOrders)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { orders: ordersWithProducts, pagination };
}

export async function getNormalOrderDetails(orderId: number) {
  await checkPermission("orders", "view");

  const db = await getDb();

  // Subquery for product count
  const productCountSubquery = db
    .select({
      orderId: normalOrderProducts.orderId,
      count: count(normalOrderProducts.productId).as("productCount"),
    })
    .from(normalOrderProducts)
    .groupBy(normalOrderProducts.orderId)
    .as("productCounts");

  // Main query
  const ordersResult = await db
    .select({
      id: normalOrders.id,
      name: sql`COALESCE(${users.name}, ${normalOrders.name})`,
      mobile: sql`COALESCE(${users.mobile}, ${normalOrders.mobile})`,
      status: normalOrders.status,
      address: {
        city: addresses.city,
        floor: addresses.floor,
        pincode: addresses.pincode,
        building: addresses.building,
        locality: addresses.locality,
        landmark: addresses.landmark,
        formatted: addresses.formatted,
        houseNumber: addresses.houseNumber,
      },
      fallbackAddress: normalOrders.address,
      orderDate: normalOrders.orderDate,
      orderTotal: normalOrders.orderTotal,
      deliveryDate: normalOrders.deliveryDate,
      commentReject: normalOrders.commentReject,
      numberOfProducts: sql<number>`COALESCE(${productCountSubquery.count}, 0)`,
      couponId: normalOrders.couponId,
      couponAmount: normalOrders.couponAmount,
      transactionId: normalOrders.transactionId,
      paymentMethodId: normalOrders.paymentMethodId,
      deliveryCharges: normalOrders.deliveryCharge,
    })
    .from(normalOrders)
    .where(eq(normalOrders.id, orderId))
    .leftJoin(users, eq(normalOrders.userId, users.id))
    .leftJoin(addresses, eq(normalOrders.deliveryAddressId, addresses.id))
    .leftJoin(
      productCountSubquery,
      eq(normalOrders.id, productCountSubquery.orderId),
    );

  if (ordersResult.length === 0) {
    throw new Error("Order not found");
  }

  const products = await db
    .select()
    .from(normalOrderProducts)
    .where(eq(normalOrderProducts.orderId, orderId));

  // Combine
  const orderWithProducts = ordersResult.map((order) => ({
    ...order,
    products: products.filter((p) => p.orderId === order.id),
    address:
      order.address !== null
        ? formatAddress(order.address as FormatAddressParams)
        : order.fallbackAddress,
    couponDiscount: order.couponAmount,
    paymentMethod: order.paymentMethodId ? String(order.paymentMethodId) : undefined,
    transactionId: order.transactionId || undefined,
  }));

  return orderWithProducts;
}

export async function getSubscriptionOrderDetails(orderId: number) {
  await checkPermission("orders", "view");

  const db = await getDb();

  // Subquery for product count
  const productCountSubquery = db
    .select({
      orderId: subscriptionOrderProducts.orderId,
      count: count(subscriptionOrderProducts.productId).as("productCount"),
    })
    .from(subscriptionOrderProducts)
    .groupBy(subscriptionOrderProducts.orderId)
    .as("productCounts");

  const deliveryCountSubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      deliveryCount: sql<number>`COUNT(*)`.as("deliveryCount"),
    })
    .from(subscriptionOrderDeliveries)
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("deliveryCounts");

  const deliveryDatesSubquery = db
    .select({
      subscriptionOrderId: subscriptionOrderDeliveries.subscriptionOrderId,
      deliveryDates:
        sql<string>`JSON_ARRAYAGG(${subscriptionOrderDeliveries.deliveryDate})`.as(
          "deliveryDates",
        ),
      delveries: sql<string>`JSON_ARRAYAGG(JSON_OBJECT(
        'deliveryDate', ${subscriptionOrderDeliveries.deliveryDate},
        'status', ${subscriptionOrderDeliveries.status},
        'updatedAt', ${subscriptionOrderDeliveries.updatedAt}
      ))`.as("delveries"),
    })
    .from(subscriptionOrderDeliveries)
    .groupBy(subscriptionOrderDeliveries.subscriptionOrderId)
    .as("deliveryDates");

  // Main query
  const orderResult = await db
    .select({
      id: subscriptionOrders.id,
      name: sql`COALESCE(${users.name}, ${subscriptionOrders.name})`,
      mobile: sql`COALESCE(${users.mobile}, ${subscriptionOrders.mobile})`,
      status: subscriptionOrders.status,
      address: {
        city: addresses.city,
        floor: addresses.floor,
        pincode: addresses.pincode,
        building: addresses.building,
        locality: addresses.locality,
        landmark: addresses.landmark,
        formatted: addresses.formatted,
        houseNumber: addresses.houseNumber,
      },
      fallbackAddress: subscriptionOrders.address,
      orderDate: subscriptionOrders.orderDate,
      orderTotal: subscriptionOrders.orderTotal,
      commentReject: subscriptionOrders.commentReject,
      numberOfProducts: sql<number>`COALESCE(${productCountSubquery.count}, 0)`,
      deliveryCount: sql<number>`COALESCE(${deliveryCountSubquery.deliveryCount}, 1 )`,
      deliveryDates: sql<string>`COALESCE(${deliveryDatesSubquery.deliveryDates}, JSON_ARRAY())`,
      delveries: deliveryDatesSubquery.delveries,
      couponId: subscriptionOrders.couponId,
      couponAmount: subscriptionOrders.couponAmt,
      transactionId: subscriptionOrders.transId,
      paymentMethodId: subscriptionOrders.paymentMethodId,
      deliveryCharges: subscriptionOrders.deliveryCharge,
    })
    .from(subscriptionOrders)
    .where(eq(subscriptionOrders.id, orderId))
    .leftJoin(
      productCountSubquery,
      eq(subscriptionOrders.id, productCountSubquery.orderId),
    )
    .leftJoin(
      deliveryCountSubquery,
      eq(deliveryCountSubquery.subscriptionOrderId, subscriptionOrders.id),
    )
    .leftJoin(
      deliveryDatesSubquery,
      eq(deliveryDatesSubquery.subscriptionOrderId, subscriptionOrders.id),
    )
    .leftJoin(addresses, eq(addresses.id, subscriptionOrders.deliveryAddressId))
    .leftJoin(cities, eq(cities.id, addresses.cityId))
    .leftJoin(users, eq(subscriptionOrders.userId, users.id));

  if (orderResult.length === 0) {
    throw new Error("Order not found");
  }

  const products = await db
    .select()
    .from(subscriptionOrderProducts)
    .where(eq(subscriptionOrderProducts.orderId, orderId));

  // Combine
  const orderWithProducts = orderResult.map((order) => ({
    ...order,
    products: products.filter((p) => p.orderId === order.id),
    address:
      order.address !== null
        ? formatAddress(order.address as FormatAddressParams)
        : order.fallbackAddress,
    couponDiscount: order.couponAmount,
    paymentMethod: order.paymentMethodId ? String(order.paymentMethodId) : undefined,
  }));

  return orderWithProducts;
}
