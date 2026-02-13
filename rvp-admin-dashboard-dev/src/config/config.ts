export const DB_DATABASE = process.env.DB_DATABASE;
export const DB_HOST = process.env.DB_HOST;
export const DB_USER = process.env.DB_USER;
export const DB_PASSWORD = process.env.DB_PASSWORD;

export const S3_REGION = process.env.REGION;
export const S3_ACCESS_KEY_ID = process.env.ACCESS_KEY_ID!;
export const S3_SECRET_ACCESS_KEY = process.env.SECRET_ACCESS_KEY!;
export const S3_BUCKET_NAME = process.env.BUCKET_NAME;

export const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET;

export const CDN_URL = process.env.NEXT_PUBLIC_CDN_URL;

export const NODE_ENV = process.env.NODE_ENV || "development";
export const HOSTNAME = process.env.NEXT_PUBLIC_HOSTNAME || "localhost";
export const PORT = parseInt(process.env.NEXT_PUBLIC_PORT || "3000");
export const BASE_URL = `http://${HOSTNAME}:${PORT}`;

export const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER;

// Email configuration
export const ORDER_EMAIL_ENABLED = process.env.ORDER_EMAIL_ENABLED === "true";
export const SMTP_HOST = process.env.SMTP_HOST;
export const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587", 10);
export const SMTP_USER = process.env.SMTP_USER;
export const SMTP_PASS = process.env.SMTP_PASS;
export const FARMLOKAL_CC_EMAILS = process.env.FARMLOKAL_CC_EMAILS || "";