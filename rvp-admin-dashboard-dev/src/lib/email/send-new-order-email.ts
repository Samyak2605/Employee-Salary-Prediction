import "server-only";

import type { OrderStatus } from "@/types/order";
import { sendOrderStatusEmail } from "./email-service";
import {
  getNormalOrderEmailData,
  getSubscriptionOrderEmailData,
} from "./order-email-helper";

/**
 * Send email notification for a newly created order
 * Call this function after successfully inserting a new order into the database
 * 
 * @param orderId - The ID of the newly created order
 * @param orderType - Type of order: "normal" or "subscription"
 * @param status - Initial order status (usually "pending")
 */
export async function sendNewOrderEmail(
  orderId: number,
  orderType: "normal" | "subscription",
  status: OrderStatus = "pending",
): Promise<void> {
  try {
    let orderEmailData;

    if (orderType === "normal") {
      orderEmailData = await getNormalOrderEmailData(orderId, status);
    } else {
      orderEmailData = await getSubscriptionOrderEmailData(orderId, status);
    }

    if (orderEmailData) {
      // Send email asynchronously - don't await to avoid blocking order creation
      sendOrderStatusEmail(orderId, status, orderEmailData, true).catch((error) => {
        console.error(`[New Order] Email sending failed for order #${orderId}:`, error);
      });
    } else {
      console.warn(`[New Order] Could not fetch order data for order #${orderId}`);
    }
  } catch (error) {
    // Log but don't throw - order creation should succeed even if email fails
    console.error(`[New Order] Failed to send email for order #${orderId}:`, error);
  }
}

