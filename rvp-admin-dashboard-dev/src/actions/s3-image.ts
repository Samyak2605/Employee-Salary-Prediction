"use server";

import {
  S3_ACCESS_KEY_ID,
  S3_REGION,
  S3_SECRET_ACCESS_KEY,
} from "@/config/config";
import { S3_CONFIG } from "@/config/s3-config";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: S3_REGION,
  credentials: {
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  },
});

export async function uploadImage(file: File, folder: string) {
  const { name: fileName, type: fileType } = file;

  try {
    // Validate file type
    if (!S3_CONFIG.allowedTypes.includes(fileType)) {
      throw new Error("Invalid file type. Only WebP, and Avif are allowed.");
    }

    // Convert File to Buffer (required for S3)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique file name
    const fileExtension = fileName.substring(fileName.lastIndexOf("."));
    const fileNameWithSec = `${fileName.split(".").at(0)}-${Date.now()}`;
    const key = `${folder}/${fileNameWithSec}${fileExtension}`;
    const fullKey = `images/${key}`;

    const command = new PutObjectCommand({
      Key: fullKey,
      Body: buffer,
      ContentType: fileType,
      Bucket: S3_CONFIG.bucketName,
    });
    await s3Client.send(command);

    return key;
  } catch (err) {
    console.error("Failed to upload image:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Failed to upload image to S3";
    throw new Error(errorMessage);
  }
}

export async function editImage(file: File, key: string) {
  const { type: fileType } = file;

  try {
    // Validate file type
    if (!S3_CONFIG.allowedTypes.includes(fileType)) {
      throw new Error("Invalid file type. Only WebP, and Avif are allowed.");
    }

    // Convert File to Buffer (required for S3)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fullKey = `images/${key}`;

    const command = new PutObjectCommand({
      Key: fullKey,
      Body: buffer,
      ContentType: fileType,
      Bucket: S3_CONFIG.bucketName,
    });
    await s3Client.send(command);

    return key;
  } catch (err) {
    console.error("Failed to edit image:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Failed to update image in S3";
    throw new Error(errorMessage);
  }
}

export async function deleteImage(key: string) {
  try {
    const fullKey = `images/${key}`;

    const command = new PutObjectCommand({
      Key: fullKey,
      Bucket: S3_CONFIG.bucketName,
    });
    await s3Client.send(command);

    return key;
  } catch (err) {
    console.error("Failed to delete image:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Failed to delete image from S3";
    throw new Error(errorMessage);
  }
}
