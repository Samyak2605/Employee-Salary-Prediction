import "server-only";

import { getDb } from "@/db";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { normalOrderProducts } from "@/db/schema/orders/normal-order-products";
import { subscriptionOrders } from "@/db/schema/orders/subscription-order";
import { subscriptionOrderProducts } from "@/db/schema/orders/subscription-order-products";
import { addresses } from "@/db/schema/users/addresses";
import { users } from "@/db/schema/users/users";
import { formatAddress, FormatAddressParams } from "@/lib/address";
import type { OrderStatus } from "@/types/order";
import { eq } from "drizzle-orm";
import type { OrderEmailData } from "./email-service";

/**
 * Safely convert a date to ISO string
 */
function toISOString(date: Date | string | null | undefined): string {
  if (!date) return new Date().toISOString();
  if (typeof date === "string") {
    return new Date(date).toISOString();
  }
  return date.toISOString();
}

/**
 * Fetch and format normal order data for email
 */
export async function getNormalOrderEmailData(
  orderId: number,
  status: OrderStatus,
): Promise<OrderEmailData | null> {
  const db = await getDb();

  const orderResult = await db
    .select({
      id: normalOrders.id,
      name: normalOrders.name,
      mobile: normalOrders.mobile,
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
      couponAmount: normalOrders.couponAmount,
      deliveryCharges: normalOrders.deliveryCharge,
      subtotal: normalOrders.subtotal,
      userEmail: users.email,
      userName: users.name,
    })
    .from(normalOrders)
    .where(eq(normalOrders.id, orderId))
    .leftJoin(users, eq(normalOrders.userId, users.id))
    .leftJoin(addresses, eq(normalOrders.deliveryAddressId, addresses.id))
    .limit(1);

  if (orderResult.length === 0) {
    return null;
  }

  const order = orderResult[0];

  // Get products
  const products = await db
    .select()
    .from(normalOrderProducts)
    .where(eq(normalOrderProducts.orderId, orderId));

  // Format address
  const deliveryAddress =
    order.address !== null
      ? formatAddress(order.address as FormatAddressParams)
      : order.fallbackAddress || "Address not available";

  // Get customer email - prefer user email, fallback to a placeholder if needed
  // Note: If email is not available, the email service will skip sending
  const customerEmail = order.userEmail || "";

  return {
    orderId: order.id,
    status,
    orderDate: toISOString(order.orderDate),
    customerName: order.userName || order.name || "Customer",
    customerEmail,
    customerMobile: order.mobile,
    deliveryAddress,
    items: products.map((prod) => ({
      name: prod.productTitle || "Unknown Product",
      quantity: prod.productQuantity,
      unitPrice: prod.productPrice,
      discount: prod.productDiscount || 0,
    })),
    subtotal: order.subtotal,
    deliveryCharges: order.deliveryCharges,
    couponDiscount: order.couponAmount || 0,
    orderTotal: order.orderTotal,
    deliveryDate: order.deliveryDate ? toISOString(order.deliveryDate) : null,
    statusChangeDate: new Date().toISOString(),
    orderType: "normal",
  };
}

/**
 * Fetch and format subscription order data for email
 */
export async function getSubscriptionOrderEmailData(
  orderId: number,
  status: OrderStatus,
): Promise<OrderEmailData | null> {
  const db = await getDb();

  const orderResult = await db
    .select({
      id: subscriptionOrders.id,
      name: subscriptionOrders.name,
      mobile: subscriptionOrders.mobile,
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
      couponAmount: subscriptionOrders.couponAmt,
      deliveryCharges: subscriptionOrders.deliveryCharge,
      subtotal: subscriptionOrders.subtotal,
      userEmail: users.email,
      userName: users.name,
    })
    .from(subscriptionOrders)
    .where(eq(subscriptionOrders.id, orderId))
    .leftJoin(users, eq(subscriptionOrders.userId, users.id))
    .leftJoin(addresses, eq(addresses.id, subscriptionOrders.deliveryAddressId))
    .limit(1);

  if (orderResult.length === 0) {
    return null;
  }

  const order = orderResult[0];

  // Get products
  const products = await db
    .select()
    .from(subscriptionOrderProducts)
    .where(eq(subscriptionOrderProducts.orderId, orderId));

  // Format address
  const deliveryAddress =
    order.address !== null
      ? formatAddress(order.address as FormatAddressParams)
      : order.fallbackAddress || "Address not available";

  // Get customer email
  const customerEmail = order.userEmail || "";

  return {
    orderId: order.id,
    status,
    orderDate: toISOString(order.orderDate),
    customerName: order.userName || order.name || "Customer",
    customerEmail,
    customerMobile: order.mobile,
    deliveryAddress,
    items: products.map((prod) => ({
      name: prod.productTitle || "Unknown Product",
      quantity: prod.productQuantity,
      unitPrice: prod.productPrice,
      discount: prod.producDiscount || 0,
    })),
    subtotal: order.subtotal,
    deliveryCharges: order.deliveryCharges,
    couponDiscount: order.couponAmount || 0,
    orderTotal: order.orderTotal,
    deliveryDate: null, // Subscription orders may have multiple delivery dates
    statusChangeDate: new Date().toISOString(),
    orderType: "subscription",
  };
}

