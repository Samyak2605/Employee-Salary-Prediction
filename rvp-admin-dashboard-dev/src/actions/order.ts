"use server";

import { OrderStatus } from "../types/order";
import { checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { subscriptionOrders } from "@/db/schema/orders/subscription-order";
import { eq } from "drizzle-orm";
import { sendOrderStatusEmail } from "@/lib/email/email-service";
import {
  getNormalOrderEmailData,
  getSubscriptionOrderEmailData,
} from "@/lib/email/order-email-helper";

export async function changeNormalOrderStatus(
  id: number,
  status: OrderStatus,
  commentReject?: string,
  deliveryDate?: string,
) {
  try {
    await checkPermission("orders", "edit");
  } catch (error) {   
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit orders",
    };
  }

  try {
    const db = await getDb();
    
    // Get current order status to check if this is a valid status change
    const currentOrder = await db
      .select({ status: normalOrders.status })
      .from(normalOrders)
      .where(eq(normalOrders.id, id))
      .limit(1);

    if (currentOrder.length === 0) {
      return { success: false, message: "Order not found" };
    }

    const currentStatus = currentOrder[0].status;
    const isStatusChanged = currentStatus !== status;

    const updateData: {
      status: OrderStatus;
      commentReject?: string;
      deliveryDate?: Date;
    } = { status, commentReject };
    
    if (deliveryDate) {
      updateData.deliveryDate = new Date(deliveryDate);
    }
    
    await db
      .update(normalOrders)
      .set(updateData)
      .where(eq(normalOrders.id, id));

    // Send email notification if status changed (valid transition)
    let emailStatus: { success: boolean; message: string } | null = null;
    if (isStatusChanged) {
      try {
        console.log(`[Order Status] Status changed from ${currentStatus} to ${status} for order #${id}. Preparing email...`);
        const orderEmailData = await getNormalOrderEmailData(id, status);
        if (orderEmailData) {
          console.log(`[Order Status] Order email data retrieved for order #${id}. Customer email: ${orderEmailData.customerEmail || "NOT SET"}`);
          
          // Check email configuration before attempting to send
          const ORDER_EMAIL_ENABLED = process.env.ORDER_EMAIL_ENABLED?.toLowerCase().trim() === "true";
          const SMTP_HOST = process.env.SMTP_HOST?.trim();
          const SMTP_USER = process.env.SMTP_USER?.trim();
          const SMTP_PASS = process.env.SMTP_PASS?.trim();
          
          if (!ORDER_EMAIL_ENABLED) {
            emailStatus = {
              success: false,
              message: "Email notifications are disabled. Set ORDER_EMAIL_ENABLED=true in .env",
            };
          } else if (!orderEmailData.customerEmail || !orderEmailData.customerEmail.includes("@")) {
            emailStatus = {
              success: false,
              message: `Customer email not found for order #${id}. Email not sent.`,
            };
          } else if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
            emailStatus = {
              success: false,
              message: "SMTP configuration missing. Check SMTP_HOST, SMTP_USER, and SMTP_PASS in .env",
            };
          } else {
            // Try to send email and catch errors
            try {
              await sendOrderStatusEmail(id, status, orderEmailData, false);
              emailStatus = {
                success: true,
                message: `Email notification sent successfully to ${orderEmailData.customerEmail}`,
              };
            } catch (emailError) {
              const errorMessage = emailError instanceof Error ? emailError.message : "Unknown error";
              emailStatus = {
                success: false,
                message: `Failed to send email: ${errorMessage}`,
              };
            }
          }
        } else {
          emailStatus = {
            success: false,
            message: `Could not retrieve order data for email (order #${id})`,
          };
        }
      } catch (emailError) {
        const errorMessage = emailError instanceof Error ? emailError.message : "Unknown error";
        emailStatus = {
          success: false,
          message: `Email preparation failed: ${errorMessage}`,
        };
      }
    }

    return {
      success: true,
      message: "Order status changed successfully",
      emailStatus,
    };
  } catch (err) {
    console.error(err);
    console.error("Failed to change status");
    return { success: false, message: "Failed to change order status" };
  }
}

export async function changeSubscriptionOrderStatus(
  id: number,
  status: OrderStatus,
  commentReject: string,
) {
  try {
    await checkPermission("orders", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit orders",
    };
  }

  try {
    const db = await getDb();
    
    // Get current order status to check if this is a valid status change
    const currentOrder = await db
      .select({ status: subscriptionOrders.status })
      .from(subscriptionOrders)
      .where(eq(subscriptionOrders.id, id))
      .limit(1);

    if (currentOrder.length === 0) {
      return { success: false, message: "Order not found" };
    }

    const currentStatus = currentOrder[0].status;
    const isStatusChanged = currentStatus !== status;

    await db
      .update(subscriptionOrders)
      .set({ status, commentReject })
      .where(eq(subscriptionOrders.id, id));

    // Send email notification if status changed (valid transition)
    let emailStatus: { success: boolean; message: string } | null = null;
    if (isStatusChanged) {
      try {
        console.log(`[Order Status] Status changed from ${currentStatus} to ${status} for subscription order #${id}. Preparing email...`);
        const orderEmailData = await getSubscriptionOrderEmailData(id, status);
        if (orderEmailData) {
          console.log(`[Order Status] Order email data retrieved for subscription order #${id}. Customer email: ${orderEmailData.customerEmail || "NOT SET"}`);
          
          // Check email configuration before attempting to send
          const ORDER_EMAIL_ENABLED = process.env.ORDER_EMAIL_ENABLED?.toLowerCase().trim() === "true";
          const SMTP_HOST = process.env.SMTP_HOST?.trim();
          const SMTP_USER = process.env.SMTP_USER?.trim();
          const SMTP_PASS = process.env.SMTP_PASS?.trim();
          
          if (!ORDER_EMAIL_ENABLED) {
            emailStatus = {
              success: false,
              message: "Email notifications are disabled. Set ORDER_EMAIL_ENABLED=true in .env",
            };
          } else if (!orderEmailData.customerEmail || !orderEmailData.customerEmail.includes("@")) {
            emailStatus = {
              success: false,
              message: `Customer email not found for order #${id}. Email not sent.`,
            };
          } else if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
            emailStatus = {
              success: false,
              message: "SMTP configuration missing. Check SMTP_HOST, SMTP_USER, and SMTP_PASS in .env",
            };
          } else {
            // Try to send email and catch errors
            try {
              await sendOrderStatusEmail(id, status, orderEmailData, false);
              emailStatus = {
                success: true,
                message: `Email notification sent successfully to ${orderEmailData.customerEmail}`,
              };
            } catch (emailError) {
              const errorMessage = emailError instanceof Error ? emailError.message : "Unknown error";
              emailStatus = {
                success: false,
                message: `Failed to send email: ${errorMessage}`,
              };
            }
          }
        } else {
          emailStatus = {
            success: false,
            message: `Could not retrieve order data for email (order #${id})`,
          };
        }
      } catch (emailError) {
        const errorMessage = emailError instanceof Error ? emailError.message : "Unknown error";
        emailStatus = {
          success: false,
          message: `Email preparation failed: ${errorMessage}`,
        };
      }
    }

    return {
      success: true,
      message: "Order status changed successfully",
      emailStatus,
    };
  } catch (err) {
    console.error(err);
    console.error("Failed to change status");
    return { success: false, message: "Failed to change order status" };
  }
}
