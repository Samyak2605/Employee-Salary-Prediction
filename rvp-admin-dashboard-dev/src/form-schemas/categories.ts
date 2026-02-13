import { validateCategoryImage } from "@/lib/utils";
import z from "zod";
import { editImageSchema, imageSchema } from "./utils";

export const categorySchema = z.object({
  title: z.string().nonempty("Title is required"),
  img: imageSchema
    .refine(
      async (file) => await validateCategoryImage(file),
      "Image must be at least 250px wide and square",
    )
    .nonoptional("Please provide category image"),
  status: z.literal(["0", "1"]).nonoptional("Please select status"),
  description: z.string().nonempty("Description is required"),
  metaDescription: z
    .string("Meta Description is required")
    .nonempty("Please provide meta description"),
  slugUrl: z.string().nonempty("Please provide slug url"),
  canonicalUrl: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.url().nullable()),
  focusKeyword: z.string().nonempty("Please provide focus keyword"),
  structuredData: z
    .string()
    .refine(
      (val) => {
        if (!val) return true;
        try {
          JSON.parse(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Structured Data must be valid JSON" },
    )
    .nonempty("Please provide structured data markup"),
  ogTitle: z
    .string("Please provide Og title")
    .nonempty("Please provide Og title"),
  ogDescription: z
    .string("Please provide Og description")
    .nonempty("Please provide Og description"),
  ogImage: imageSchema
    .refine(
      async (file) => await validateCategoryImage(file),
      "Image must be at least 250px wide and square",
    )
    .nonoptional("Please provide Og image"),
});

export type CategoryFormType = z.input<typeof categorySchema>;
export type CategoryFormOutput = z.output<typeof categorySchema>;

export const editCategorySchema = z.object({
  ...categorySchema.shape,
  img: editImageSchema.refine(
    async (val) =>
      typeof val === "string" ? true : await validateCategoryImage(val),
    "Image must be at least 250px wide and square",
  ),
  ogImage: editImageSchema.refine(
    async (val) =>
      typeof val === "string" ? true : await validateCategoryImage(val),
    "Image must be at least 250px wide and square",
  ),
});

export type EditCategoryFormType = z.input<typeof editCategorySchema>;
export type EditCategoryFormOutput = z.output<typeof editCategorySchema>;
