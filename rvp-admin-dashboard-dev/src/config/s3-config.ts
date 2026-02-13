import { S3_BUCKET_NAME, S3_REGION } from "./config";

export const S3_CONFIG = {
  bucketName: S3_BUCKET_NAME,
  region: S3_REGION,
  maxFileSize: 0.5 * 1024 * 1024, // 500kb
  allowedTypes: ["image/webp", "image/avif"],
  allowedExtensions: [".webp", ".avif"],
};
