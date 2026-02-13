import z from "zod";

export const imageSchema = z
  .file("Image is required")
  .max(500 * 1024, "Max file size is 500kb")
  .mime(
    ["image/webp", "image/avif"],
    "Only .webp and .avif formats are supported",
  );

export const editImageSchema = z.union([imageSchema, z.string()]);
