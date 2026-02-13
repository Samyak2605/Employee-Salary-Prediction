import "server-only";

import nodemailer from "nodemailer";
import type { OrderStatus } from "@/types/order";
import { CDN_URL, BASE_URL, HOSTNAME, PORT } from "@/config/config";

// Email configuration from environment variables
// Note: ORDER_EMAIL_ENABLED must be exactly "true" (case-sensitive, no quotes)
const ORDER_EMAIL_ENABLED = process.env.ORDER_EMAIL_ENABLED?.toLowerCase().trim() === "true";
const SMTP_HOST = process.env.SMTP_HOST?.trim();
const SMTP_PORT = parseInt(process.env.SMTP_PORT?.trim() || "587", 10);
const SMTP_USER = process.env.SMTP_USER?.trim();
const SMTP_PASS = process.env.SMTP_PASS?.trim();
const FARMLOKAL_CC_EMAILS = (process.env.FARMLOKAL_CC_EMAILS || "").trim();

// In-memory cache to prevent duplicate emails (orderId + status)
// In production, consider using Redis or a database table
const sentEmailsCache = new Set<string>();

export interface OrderEmailData {
  orderId: number;
  status: OrderStatus;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  customerMobile?: string | null;
  deliveryAddress: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }>;
  subtotal: number;
  deliveryCharges?: number;
  couponDiscount?: number;
  orderTotal: number;
  deliveryDate?: string | null;
  statusChangeDate: string;
  orderType: "normal" | "subscription";
}

/**
 * Get status-specific message for email
 */
function getStatusMessage(status: OrderStatus, isNewOrder: boolean): string {
  if (isNewOrder) {
    return "Thank you for your order! We have received your order and will process it shortly.";
  }

  switch (status) {
    case "pending":
      return "Your order is pending confirmation.";
    case "processing":
      return "Your order is being processed and will be prepared soon.";
    case "shipped":
      return "Your order has been shipped and is on its way to you.";
    case "completed":
      return "Your order has been delivered successfully. Thank you for shopping with us!";
    case "cancelled":
      return "Your order has been cancelled. If you have any questions, please contact our support team.";
    case "failed":
      return "Unfortunately, your order could not be processed. Please contact our support team for assistance.";
    default:
      return "Your order status has been updated.";
  }
}

/**
 * Generate HTML email content
 */
function generateEmailHTML(data: OrderEmailData, isNewOrder: boolean): string {
  const statusMessage = getStatusMessage(data.status, isNewOrder);
  const statusColor =
    data.status === "completed"
      ? "#10b981"
      : data.status === "cancelled" || data.status === "failed"
        ? "#ef4444"
        : "#3b82f6";

  const itemsHTML = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${item.unitPrice.toFixed(2)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${((item.unitPrice - (item.discount || 0)) * item.quantity).toFixed(2)}</td>
    </tr>
  `,
    )
    .join("");

  // Get logo URL - use CDN if available, otherwise construct from BASE_URL
  // For emails, we need absolute URLs
  let logoUrl = "";
  if (CDN_URL) {
    logoUrl = `${CDN_URL}/logo.png`;
  } else {
    // Use BASE_URL or construct from environment
    const baseUrl = BASE_URL || `http://${HOSTNAME}:${PORT}`;
    logoUrl = `${baseUrl}/logo.png`;
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order ${isNewOrder ? "Confirmation" : "Status Update"}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px;">
    <!-- Logo at top center -->
    <div style="text-align: center; margin-bottom: 20px;">
      <img src="${logoUrl}" alt="FarmLokal Logo" style="max-width: 200px; height: auto; display: block; margin: 0 auto;" />
    </div>
    
    <h1 style="color: #1f2937; margin-top: 0; text-align: center;">FarmLokal Order ${isNewOrder ? "Confirmation" : "Update"}</h1>
    
    <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p style="font-size: 16px; margin-bottom: 20px;">${statusMessage}</p>
      
      <div style="background-color: ${statusColor}15; border-left: 4px solid ${statusColor}; padding: 12px; margin: 20px 0; border-radius: 4px;">
        <strong style="color: ${statusColor}; text-transform: uppercase;">${data.status}</strong>
      </div>
      
      <div style="margin: 20px 0;">
        <h2 style="color: #1f2937; font-size: 18px; margin-bottom: 10px;">Order Details</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280;"><strong>Order ID:</strong></td>
            <td style="padding: 8px 0; text-align: right;"><strong>#${data.orderId}</strong></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Order Date:</td>
            <td style="padding: 8px 0; text-align: right;">${new Date(data.orderDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}</td>
          </tr>
          ${data.deliveryDate ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Delivery Date:</td>
            <td style="padding: 8px 0; text-align: right;">${new Date(data.deliveryDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}</td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Status Updated:</td>
            <td style="padding: 8px 0; text-align: right;">${new Date(data.statusChangeDate).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}</td>
          </tr>
        </table>
      </div>
      
      <div style="margin: 20px 0;">
        <h2 style="color: #1f2937; font-size: 18px; margin-bottom: 10px;">Customer Information</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Name:</td>
            <td style="padding: 8px 0; text-align: right;">${data.customerName}</td>
          </tr>
          ${data.customerMobile ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Mobile:</td>
            <td style="padding: 8px 0; text-align: right;">${data.customerMobile}</td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Delivery Address:</td>
            <td style="padding: 8px 0; text-align: right; vertical-align: top;">${data.deliveryAddress}</td>
          </tr>
        </table>
      </div>
      
      <div style="margin: 20px 0;">
        <h2 style="color: #1f2937; font-size: 18px; margin-bottom: 10px;">Order Items</h2>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb;">
          <thead>
            <tr style="background-color: #f9fafb;">
              <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Item</th>
              <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
              <th style="padding: 8px; text-align: right; border-bottom: 2px solid #e5e7eb;">Unit Price</th>
              <th style="padding: 8px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>
      </div>
      
      <div style="margin: 20px 0;">
        <h2 style="color: #1f2937; font-size: 18px; margin-bottom: 10px;">Order Summary</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Subtotal:</td>
            <td style="padding: 8px 0; text-align: right;">₹${data.subtotal.toFixed(2)}</td>
          </tr>
          ${data.deliveryCharges ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Delivery Charges:</td>
            <td style="padding: 8px 0; text-align: right;">₹${data.deliveryCharges.toFixed(2)}</td>
          </tr>
          ` : ""}
          ${data.couponDiscount ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280;">Coupon Discount:</td>
            <td style="padding: 8px 0; text-align: right; color: #10b981;">-₹${data.couponDiscount.toFixed(2)}</td>
          </tr>
          ` : ""}
          <tr style="border-top: 2px solid #e5e7eb; margin-top: 10px;">
            <td style="padding: 12px 0; font-size: 18px; font-weight: bold; color: #1f2937;">Total:</td>
            <td style="padding: 12px 0; text-align: right; font-size: 18px; font-weight: bold; color: #1f2937;">₹${data.orderTotal.toFixed(2)}</td>
          </tr>
        </table>
      </div>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
      If you have any questions about your order, please contact our support team.
    </p>
    
    <p style="color: #6b7280; font-size: 14px; margin-top: 10px;">
      Thank you for choosing FarmLokal!
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Generate plain text email content
 */
function generateEmailText(data: OrderEmailData, isNewOrder: boolean): string {
  const statusMessage = getStatusMessage(data.status, isNewOrder);
  const itemsText = data.items
    .map(
      (item) =>
        `  - ${item.name} (Qty: ${item.quantity}) - ₹${((item.unitPrice - (item.discount || 0)) * item.quantity).toFixed(2)}`,
    )
    .join("\n");

  return `
FarmLokal Order ${isNewOrder ? "Confirmation" : "Update"}

${statusMessage}

Order Details:
  Order ID: #${data.orderId}
  Order Date: ${new Date(data.orderDate).toLocaleDateString("en-GB")}
  ${data.deliveryDate ? `Delivery Date: ${new Date(data.deliveryDate).toLocaleDateString("en-GB")}\n` : ""}Status Updated: ${new Date(data.statusChangeDate).toLocaleString("en-GB")}
  Status: ${data.status.toUpperCase()}

Customer Information:
  Name: ${data.customerName}
  ${data.customerMobile ? `Mobile: ${data.customerMobile}\n` : ""}Delivery Address: ${data.deliveryAddress}

Order Items:
${itemsText}

Order Summary:
  Subtotal: ₹${data.subtotal.toFixed(2)}
  ${data.deliveryCharges ? `Delivery Charges: ₹${data.deliveryCharges.toFixed(2)}\n` : ""}${data.couponDiscount ? `Coupon Discount: -₹${data.couponDiscount.toFixed(2)}\n` : ""}Total: ₹${data.orderTotal.toFixed(2)}

If you have any questions about your order, please contact our support team.

Thank you for choosing FarmLokal!
  `.trim();
}

/**
 * Create Nodemailer transporter
 */
function createTransporter() {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP configuration is missing. Please check environment variables.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465, // true for 465, false for other ports
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

/**
 * Get CC emails from environment variable
 */
function getCCEmails(): string[] {
  if (!FARMLOKAL_CC_EMAILS) {
    return [];
  }
  return FARMLOKAL_CC_EMAILS.split(",").map((email) => email.trim()).filter(Boolean);
}

/**
 * Check if email was already sent for this orderId + status combination
 */
function hasEmailBeenSent(orderId: number, status: OrderStatus): boolean {
  const key = `${orderId}-${status}`;
  return sentEmailsCache.has(key);
}

/**
 * Mark email as sent for this orderId + status combination
 */
function markEmailAsSent(orderId: number, status: OrderStatus): void {
  const key = `${orderId}-${status}`;
  sentEmailsCache.add(key);
  
  // Clean up old entries periodically (keep last 1000 entries)
  if (sentEmailsCache.size > 1000) {
    const entries = Array.from(sentEmailsCache);
    sentEmailsCache.clear();
    entries.slice(-500).forEach((entry) => sentEmailsCache.add(entry));
  }
}

/**
 * Send order status email
 * @param orderId - Order ID
 * @param status - Current order status
 * @param orderData - Order data for email content
 * @param isNewOrder - Whether this is a new order (true) or status update (false)
 */
export async function sendOrderStatusEmail(
  orderId: number,
  status: OrderStatus,
  orderData: OrderEmailData,
  isNewOrder: boolean = false,
): Promise<void> {
  console.log(`[Email] Attempting to send email for order #${orderId} with status ${status}`);
  
  // Check if email notifications are enabled
  if (!ORDER_EMAIL_ENABLED) {
    throw new Error(`Email notifications are disabled. Set ORDER_EMAIL_ENABLED=true in .env file.`);
  }

  // Check for duplicate emails
  if (hasEmailBeenSent(orderId, status)) {
    throw new Error(`Email for order #${orderId} with status ${status} was already sent. Duplicate prevented.`);
  }

  // Validate customer email
  if (!orderData.customerEmail || !orderData.customerEmail.includes("@")) {
    throw new Error(`Invalid customer email for order #${orderId}: "${orderData.customerEmail || "not set"}". Please ensure the customer has a valid email address.`);
  }

  // Check SMTP configuration
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    const missing = [];
    if (!SMTP_HOST) missing.push("SMTP_HOST");
    if (!SMTP_USER) missing.push("SMTP_USER");
    if (!SMTP_PASS) missing.push("SMTP_PASS");
    throw new Error(`SMTP configuration missing: ${missing.join(", ")}. Please check your .env file.`);
  }

  try {
    const transporter = createTransporter();
    const ccEmails = getCCEmails();

    const mailOptions = {
      from: `FarmLokal <${SMTP_USER}>`,
      to: orderData.customerEmail,
      cc: ccEmails.length > 0 ? ccEmails : undefined,
      subject: `FarmLokal - Order #${orderId} ${isNewOrder ? "Confirmation" : "Status Update"}`,
      text: generateEmailText(orderData, isNewOrder),
      html: generateEmailHTML(orderData, isNewOrder),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email] Successfully sent email for order #${orderId} with status ${status}. MessageId: ${info.messageId}`);
    
    // Mark as sent to prevent duplicates
    markEmailAsSent(orderId, status);
  } catch (error) {
    // Re-throw error so it can be caught and displayed to admin
    console.error(`[Email] Failed to send email for order #${orderId} with status ${status}:`, error);
    if (error instanceof Error) {
      throw new Error(`Email sending failed: ${error.message}`);
    }
    throw error;
  }
}

