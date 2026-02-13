"use server";

import type { CustomerFilters } from "@/app/(layout)/templates/components/template-preview-dialog";
import type { VariableMapping } from "@/app/(layout)/templates/utils/variable-resolver";
import { buildTemplateComponentsOrdered } from "@/app/(layout)/templates/utils/variable-resolver";
import { WHATSAPP_NUMBER } from "@/config/config";
import { checkPermission } from "@/data-access/admin";
import { getAllCustomersForMessaging } from "@/data-access/customers";
import { getDb } from "@/db";
import { users } from "@/db/schema/users/users";
import { NewCustomer, whatsappCustomers } from "@/db/schema/whatsapp/customers";
import { messages, NewMessage } from "@/db/schema/whatsapp/messages";
import { Customer } from "@/types/customer";
import { FacebookTemplate } from "@/types/messages";
import { eq } from "drizzle-orm";

const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

const WHATSAPP_API_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;
const MEDIA_UPLOAD_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/media`;

interface SendTemplateResult {
  success: boolean;
  results: {
    phoneNumber: string;
    success: boolean;
    messageId?: string;
    error?: string;
  }[];
  totalSent: number;
  totalFailed: number;
}

/* --------------------------------------------------------------------------- */
/*                    UPLOAD IMAGE TO FACEBOOK MEDIA API                      */
/* --------------------------------------------------------------------------- */
async function uploadImageToFacebook(
  imageUrl: string,
): Promise<{ success: boolean; mediaId?: string; error?: string }> {
  await checkPermission("template", "edit");

  try {
    if (!WHATSAPP_ACCESS_TOKEN) {
      return { success: false, error: "WhatsApp token not configured" };
    }

    // Step 1: Download the image from URL
    console.log("Downloading image from URL:", imageUrl);
    const imageResponse = await fetch(imageUrl);

    if (!imageResponse.ok) {
      return {
        success: false,
        error: `Failed to download image: ${imageResponse.statusText}`,
      };
    }

    // Step 2: Get image as buffer (Node.js compatible)
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const contentType =
      imageResponse.headers.get("content-type") || "image/jpeg";

    // Step 3: Create multipart form data manually for Node.js compatibility
    const boundary = `----WebKitFormBoundary${Date.now()}`;
    const CRLF = "\r\n";

    let formDataBody = "";

    // Add messaging_product field
    formDataBody += `--${boundary}${CRLF}`;
    formDataBody += `Content-Disposition: form-data; name="messaging_product"${CRLF}${CRLF}`;
    formDataBody += `whatsapp${CRLF}`;

    // Add type field
    formDataBody += `--${boundary}${CRLF}`;
    formDataBody += `Content-Disposition: form-data; name="type"${CRLF}${CRLF}`;
    formDataBody += `image${CRLF}`;

    // Add file field
    formDataBody += `--${boundary}${CRLF}`;
    formDataBody += `Content-Disposition: form-data; name="file"; filename="image.jpg"${CRLF}`;
    formDataBody += `Content-Type: ${contentType}${CRLF}${CRLF}`;

    // Combine text parts with binary data
    const textPart = Buffer.from(formDataBody, "utf-8");
    const endBoundary = Buffer.from(`${CRLF}--${boundary}--${CRLF}`, "utf-8");
    const bodyBuffer = Buffer.concat([textPart, imageBuffer, endBoundary]);

    // Step 4: Upload to Facebook Media API
    console.log("Uploading image to Facebook Media API");
    const response = await fetch(MEDIA_UPLOAD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
      },
      body: bodyBuffer,
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Failed to upload image:", result);
      return {
        success: false,
        error: result?.error?.message || "Failed to upload image",
      };
    }

    console.log("Image uploaded successfully, media ID:", result.id);
    return {
      success: true,
      mediaId: result.id,
    };
  } catch (err: any) {
    console.error("Error uploading image:", err);
    return {
      success: false,
      error: err.message || "Unknown error uploading image",
    };
  }
}

/* --------------------------------------------------------------------------- */
/*                       SEND TEMPLATE TO SINGLE NUMBER                        */
/* --------------------------------------------------------------------------- */
async function sendTemplateToNumber(
  phoneNumber: string,
  templateName: string,
  languageCode: string,
  components?: any[],
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  await checkPermission("template", "edit");

  try {
    if (!WHATSAPP_ACCESS_TOKEN) {
      return { success: false, error: "WhatsApp token not configured" };
    }

    const requestBody: any = {
      messaging_product: "whatsapp",
      to: phoneNumber,
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode },
        components,
      },
    };

    const response = await fetch(WHATSAPP_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result?.error?.message || "Failed to send template",
      };
    }

    // save message to database
    const db = await getDb();

    let customer = await db
      .select({ id: whatsappCustomers.id })
      .from(whatsappCustomers)
      .where(eq(whatsappCustomers.phoneNumber, phoneNumber))
      .limit(1);

    if (customer.length === 0) {
      // create new customer

      const user = await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.mobile, phoneNumber.slice(-10)))
        .limit(1);

      if (user.length === 0) {
        console.error(`User not found for phone number: ${phoneNumber}`);
      }

      const newCustomer: NewCustomer = {
        phoneNumber: result.contacts?.[0]?.wa_id,
        waId: result.contacts?.[0]?.wa_id,
        name: user.length > 0 ? user[0].name : null,
        userId: user.length > 0 ? user[0].id : null,
        lastMessageAt: new Date(),
      };

      customer = await db
        .insert(whatsappCustomers)
        .values(newCustomer)
        .$returningId();
    }

    const newMessage: NewMessage = {
      customerId: customer[0].id,
      waMessageId: result.messages?.[0]?.id,
      fromNumber: WHATSAPP_NUMBER!,
      toNumber: result.contacts?.[0]?.wa_id,
      direction: "outbound",
      messageType: "template",
      templateName: templateName,
    };

    await db.insert(messages).values(newMessage);

    return {
      success: true,
      messageId: result.messages?.[0]?.id,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Unknown error",
    };
  }
}

// Helper function to get and filter customers
async function getFilteredCustomers(
  customerFilters?: CustomerFilters,
): Promise<Customer[]> {
  const allCustomers = await getAllCustomersForMessaging();

  let customers = allCustomers
    .filter((c) => c.mobile !== null && c.mobile !== undefined)
    .map((c) => ({
      ...c,
      mobile: c.mobile as string,
      email: c.email ?? null,
    })) as Customer[];

  if (
    customerFilters &&
    !customerFilters.sendToAll &&
    customerFilters.customerIds.length > 0
  ) {
    const customerIdsSet = new Set(
      customerFilters.customerIds.map((id) => parseInt(id, 10)),
    );
    customers = customers.filter((customer) => customerIdsSet.has(customer.id));
    console.log(
      `Filtered to ${customers.length} customers based on provided customer IDs`,
    );
  } else {
    const BATCH_LIMIT = 100;
    if (customers.length > BATCH_LIMIT) {
      console.log(
        `Limiting to first ${BATCH_LIMIT} customers (out of ${customers.length} total)`,
      );
      customers = customers.slice(0, BATCH_LIMIT);
    }
  }

  return customers;
}

// Helper function to process components with uploaded image
function processComponentsWithImage(components: any[], mediaId: string): any[] {
  return components.map((c: any) => {
    if (c.type === "header" && c.parameters?.[0]?.type === "image") {
      return {
        ...c,
        parameters: [
          {
            type: "image",
            image: { id: mediaId },
          },
        ],
      };
    }
    return c;
  });
}
/* --------------------------------------------------------------------------- */
/* -----------------------SEND TEMPLATE TO ALL CUSTOMERS---------------------- */
/* --------------------------------------------------------------------------- */
export async function sendTemplateToAllCustomers(
  templateName: string,
  languageCode: string,
  components?: any[],
  variableMappings?: VariableMapping[],
  template?: FacebookTemplate,
  customerFilters?: CustomerFilters,
): Promise<SendTemplateResult> {
  try {
    await checkPermission("template", "edit");
  } catch (error) {
    return {
      success: false,
      results: [
        {
          phoneNumber: "N/A",
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "You do not have permission to send templates",
        },
      ],
      totalSent: 0,
      totalFailed: 1,
    };
  }

  const results: SendTemplateResult["results"] = [];
  let totalSent = 0;
  let totalFailed = 0;

  try {
    // Get filtered customers (applies 100 limit when sending to all)
    const customers = await getFilteredCustomers(customerFilters);

    if (customers.length === 0) {
      return {
        success: false,
        results: [
          {
            phoneNumber: "N/A",
            success: false,
            error:
              "No active customers with valid phone numbers found in database",
          },
        ],
        totalSent: 0,
        totalFailed: 1,
      };
    }

    console.log(
      `Found ${customers.length} active customers with valid phone numbers to send messages to`,
    );

    // Handle image upload for variable mappings (from template)
    let imageMediaId: string | undefined = undefined;
    if (variableMappings && variableMappings.length > 0 && template) {
      const headerComponent = template.components?.find(
        (c) => c.type === "HEADER" && c.format === "IMAGE",
      );
      if (headerComponent?.example?.header_handle?.[0]) {
        const imageUrl = headerComponent.example.header_handle[0];
        console.log("Uploading image for template:", imageUrl);
        const uploadResult = await uploadImageToFacebook(imageUrl);
        if (!uploadResult.success || !uploadResult.mediaId) {
          return {
            success: false,
            results: [
              {
                phoneNumber: "N/A",
                success: false,
                error: uploadResult.error || "Failed to upload image",
              },
            ],
            totalSent: 0,
            totalFailed: 1,
          };
        }
        imageMediaId = uploadResult.mediaId;
      }
    }

    // Handle image upload for static components
    let processedComponents = components;
    if (components && components.length > 0) {
      const headerComponent = components.find(
        (c: any) => c.type === "header" && c.parameters?.[0]?.type === "image",
      );
      if (headerComponent?.parameters?.[0]?.image?.link) {
        const imageUrl = headerComponent.parameters[0].image.link;
        console.log("Uploading image for static template:", imageUrl);
        const uploadResult = await uploadImageToFacebook(imageUrl);
        if (!uploadResult.success || !uploadResult.mediaId) {
          return {
            success: false,
            results: [
              {
                phoneNumber: "N/A",
                success: false,
                error: uploadResult.error || "Failed to upload image",
              },
            ],
            totalSent: 0,
            totalFailed: 1,
          };
        }
        processedComponents = processComponentsWithImage(
          components,
          uploadResult.mediaId,
        );
      }
    }

    // Send messages to all customers
    for (const customer of customers) {
      const phoneNumber = customer.mobile.replace(/[^\d]/g, "");

      if (!phoneNumber || phoneNumber.length < 10) {
        results.push({
          phoneNumber: customer.mobile,
          success: false,
          error: "Invalid phone number format",
        });
        totalFailed++;
        continue;
      }

      // Build components based on whether we have variable mappings
      let finalComponents = processedComponents;
      if (variableMappings && variableMappings.length > 0 && template) {
        finalComponents = buildTemplateComponentsOrdered(
          template,
          customer,
          variableMappings,
          imageMediaId,
        );
      }

      const res = await sendTemplateToNumber(
        phoneNumber,
        templateName,
        languageCode,
        finalComponents && finalComponents.length > 0
          ? finalComponents
          : undefined,
      );

      results.push({
        phoneNumber: customer.mobile,
        success: res.success,
        messageId: res.messageId,
        error: res.error,
      });

      res.success ? totalSent++ : totalFailed++;

      // Rate limiting: wait 150ms between sends
      await new Promise((r) => setTimeout(r, 150));
    }
  } catch (error: any) {
    return {
      success: false,
      results: [
        {
          phoneNumber: "N/A",
          success: false,
          error: error.message || "Failed to send messages",
        },
      ],
      totalSent: 0,
      totalFailed: 1,
    };
  }

  return {
    success: totalFailed === 0,
    results,
    totalSent,
    totalFailed,
  };
}

/* --------------------------------------------------------------------------- */
/* -----------------------SEND NORMAL TEXT MESSAGE---------------------------- */
/* --------------------------------------------------------------------------- */
export async function sendTextMessage(
  phoneNumber: string,
  message: string,
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    await checkPermission("template", "edit");
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "You do not have permission to send messages",
    };
  }

  try {
    if (!WHATSAPP_ACCESS_TOKEN) {
      return { success: false, error: "Token missing" };
    }

    const formatted = phoneNumber.replace(/[^\d]/g, "");

    const response = await fetch(WHATSAPP_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: formatted,
        type: "text",
        text: { body: message },
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result?.error?.message };
    }

    // save message to database
    const db = await getDb();

    let customer = await db
      .select({ id: whatsappCustomers.id })
      .from(whatsappCustomers)
      .where(eq(whatsappCustomers.phoneNumber, `91${phoneNumber.slice(-10)}`))
      .limit(1);

    if (customer.length === 0) {
      // create new customer

      const user = await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.mobile, phoneNumber.slice(-10)))
        .limit(1);

      if (user.length === 0) {
        console.error(`User not found for phone number: ${phoneNumber}`);
      }

      const newCustomer: NewCustomer = {
        phoneNumber: result.contacts?.[0]?.wa_id,
        waId: result.contacts?.[0]?.wa_id,
        name: user.length > 0 ? user[0].name : null,
        userId: user.length > 0 ? user[0].id : null,
        lastMessageAt: new Date(),
      };

      customer = await db
        .insert(whatsappCustomers)
        .values(newCustomer)
        .$returningId();
    }

    const newMessage: NewMessage = {
      customerId: customer[0].id,
      waMessageId: result.messages?.[0]?.id,
      fromNumber: WHATSAPP_NUMBER!,
      toNumber: result.contacts?.[0]?.wa_id,
      direction: "outbound",
      messageType: "text",
      textBody: message,
    };

    await db.insert(messages).values(newMessage);

    return { success: true, messageId: result.messages?.[0]?.id };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/* --------------------------------------------------------------------------- */
/*                          MARK MESSAGE AS READ                               */
/* --------------------------------------------------------------------------- */
export async function markMessageAsRead(messageId: string) {
  const body = {
    messaging_product: "whatsapp",
    status: "read",
    message_id: messageId,
  };

  const req = await fetch(WHATSAPP_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const result = (await req.json()) as { success: boolean };

  if (result.success) {
    console.log(`Message ${messageId} marked as read`);
  } else {
    console.error(`Failed to mark message ${messageId} as read`);
  }
}
