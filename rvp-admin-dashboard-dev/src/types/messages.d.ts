export type MessageDirection = "incoming" | "outgoing";
export type MessageStatus = "sent" | "delivered" | "read";

export type Message = {
  id: number;
  content: string;
  timestamp: string;
  direction: MessageDirection;
  status?: MessageStatus;
};

export type Conversation = {
  id: number;
  customerName: string;
  phoneNumber: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  messages: Message[];
};

// Facebook Graph API Template Types
export interface FacebookTemplateComponent {
  type: string;
  format?: string;
  text?: string;
  example?: {
    header_text?: string[];
    header_handle?: string[]; // For image/video/document URLs
    body_text?: string[][];
    footer_text?: string[];
  };
  buttons?: Array<{
    type: string;
    text?: string;
    url?: string;
  }>;
}

export interface FacebookTemplate {
  name: string;
  language: string;
  status: string;
  category: string;
  id: string;
  components?: FacebookTemplateComponent[];
}

// UI Template Type (mapped from Facebook Template)
export type Template = {
  id: string;
  name: string;
  category: string;
  content: string;
  variables: string[];
  whatsappTemplate: string;
  languageCode: string;
  status: string;
  hasImage?: boolean; // Whether template has an image in header
  hasVideo?: boolean; // Whether template has a video in header
  hasDocument?: boolean; // Whether template has a document in header
  imageUrl?: string; // URL of the image if present
  hasButtons?: boolean; // Whether template has buttons
  buttons?: Array<{ type: string; text?: string; url?: string }>; // Button details
};

export type Category = {
  id: string;
  name: string;
  icon: React.ElementType;
};
