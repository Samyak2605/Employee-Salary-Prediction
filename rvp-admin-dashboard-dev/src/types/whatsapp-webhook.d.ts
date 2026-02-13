type WhatsAppMessageType =
  | "text"
  | "image"
  | "video"
  | "document"
  | "template"
  | "interactive";
type WhatsAppMessagePricingCategory =
  | "service"
  | "marketing"
  | "utility"
  | "auth";
type WhatsAppMessageStatusString = "sent" | "delivered" | "read" | "failed";

interface WhatsAppWebhookBase {
  object: "whatsapp_business_account";
  entry: {
    id: string; // WABA ID
    changes: {
      field: "messages";
      value: {
        messaging_product: "whatsapp";
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
      };
    }[];
  };
}

interface WhatsAppIncomingMessageWebhook extends WhatsAppWebhookBase {
  entry: {
    id: string;
    changes: {
      field: "messages";
      value: {
        messaging_product: "whatsapp";
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts: WhatsAppContact[];
        messages: WhatsAppIncomingMessage[];
      };
    }[];
  }[];
}

interface WhatsAppContact {
  wa_id: string;
  profile: {
    name: string;
  };
}

interface WhatsAppIncomingMessage {
  from: string; // customer wa_id
  id: string; // wamid
  timestamp: string; // unix timestamp (string)
  type: WhatsAppMessageType;

  text?: {
    body: string;
  };

  image?: WhatsAppMedia;
  video?: WhatsAppMedia;
  document?: WhatsAppDocument;
}

interface WhatsAppMedia {
  id: string;
  mime_type?: string;
  sha256?: string;
}

interface WhatsAppDocument extends WhatsAppMedia {
  filename?: string;
}

interface WhatsAppStatusWebhook extends WhatsAppWebhookBase {
  entry: {
    id: string;
    changes: {
      field: "messages";
      value: {
        messaging_product: "whatsapp";
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        statuses: WhatsAppMessageStatus[];
      };
    }[];
  }[];
}

interface WhatsAppMessageStatus {
  id: string; // wamid
  status: WhatsAppMessageStatusString;
  timestamp: string;
  recipient_id: string;

  conversation?: {
    id: string;
    origin: {
      type: WhatsAppMessagePricingCategory;
    };
  };

  pricing?: {
    billable: boolean;
    pricing_model: "CBP";
    category: WhatsAppMessagePricingCategory;
  };

  errors?: WhatsAppStatusError[];
}

interface WhatsAppStatusError {
  code: number;
  title: string;
  message: string;
}

type WhatsAppWebhookPayload =
  | WhatsAppIncomingMessageWebhook
  | WhatsAppStatusWebhook;
