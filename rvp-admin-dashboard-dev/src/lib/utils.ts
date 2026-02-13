import { uploadImage } from "@/actions/s3-image";
import { CDN_URL } from "@/config/config";
import { clsx, type ClassValue } from "clsx";
import { formatDistanceToNow } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const currency = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
  }).format(n);

export const numberFmt = (n: number) => new Intl.NumberFormat().format(n);

export function getUrlForCdnResource(imagePath: string) {
  if (imagePath == null) {
    throw new Error(`🔴 imagePath is not set`);
  }

  return `${CDN_URL}/images/${imagePath}`;
}

export function resolveImageURL(imagePath?: string | null) {
  const placeholder = "/placeholder.svg";

  if (!imagePath) {
    return placeholder;
  } else if (imagePath.startsWith("https://")) {
    return imagePath;
  } else {
    return getUrlForCdnResource(imagePath);
  }
}

export function formatWord(text: string) {
  return text[0].toUpperCase() + text.slice(1);
}

export function createSlug(text: string) {
  return text
    ?.toLowerCase()
    .replace(/&/g, "and") // replace "&" with "and"
    .replace(/,/g, " ") // replace commas with space
    .replace(/[^a-z0-9\s-]/g, "") // remove all other special chars
    .replace(/\s+/g, "-") // convert spaces to hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-|-$/g, "");
}

export async function getImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const validateCategoryImage = async (file: File) => {
  const dimensions = await getImageDimensions(file);

  // Minimum 500px width
  if (dimensions.width < 250) return false;

  // Must be 1:1 square
  if (dimensions.width !== dimensions.height) return false;

  return true;
};

export async function handleEditingImageUpload(file: File | string) {
  if (file instanceof File) {
    return await uploadImage(file, "devTest");
  } else {
    return file;
  }
}

export function isIncomingMessage(
  payload: WhatsAppWebhookPayload,
): payload is WhatsAppIncomingMessageWebhook {
  return "messages" in payload.entry[0].changes[0].value;
}

export function isStatusUpdate(
  payload: WhatsAppWebhookPayload,
): payload is WhatsAppStatusWebhook {
  return "statuses" in payload.entry[0].changes[0].value;
}

export function formatPhoneNumber(phoneNumber: string) {
  return `+91 ${phoneNumber.slice(5)} ${phoneNumber.slice(6, 10)}`;
}

export function is24HoursAgo(date: Date | string | null | undefined) {
  if (!date) return false;
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return false;
  return dateObj.getTime() - new Date().getTime() < 1000 * 60 * 60 * 24;
}

export function formatTimeAgo(date: Date | string | null | undefined) {
  if (!date) return "N/A";
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return "N/A";
  return formatDistanceToNow(dateObj, { addSuffix: true });
}
