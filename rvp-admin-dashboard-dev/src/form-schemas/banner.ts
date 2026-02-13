import { z } from "zod";

const MAX_FILE_SIZE = 0.5 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = ["image/webp", "image/avif"];

export const bannerSchema = z.object({
  img: z
    .union([
      z
        .instanceof(File)
        .refine((file) => file.size > 0, "Image is required")
        .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 500kb")
        .refine(
          (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
          "Only .webp and .avif formats are supported",
        ),

      z.string().min(1, "Existing image URL is required"),
    ])
    .optional(),

  status: z.enum(["0", "1"], { message: "Invalid status" }),

  type: z.enum(
    ["marketing", "refer", "review", "milk_testing", "vacation", "generic"],
    { message: "Invalid banner type" },
  ),

  url: z.string().min(1, "URL is required").url("Please enter a valid URL"),
});

export type BannerFormData = z.infer<typeof bannerSchema>;
