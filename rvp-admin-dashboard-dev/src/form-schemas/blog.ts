import { z } from "zod";

const urlField = (msg: string) =>
  z
    .string()
    .nonempty(msg)
    .refine((v) => /^https?:\/\/.+/.test(v), msg);

const optionalUrlOrFileField = (msg: string) =>
  z
    .union([
      z.instanceof(File),
      z.string().refine((v) => {
        if (!v) return true;
        return /^https?:\/\/.+/.test(v);
      }, msg),
      z.literal(""),
      z.undefined()
    ])
    .optional();

const requiredUrlOrFileField = (msg: string) =>
  z
    .union([
      z.instanceof(File),
      z.string().nonempty(msg).refine((v) => {
        return /^https?:\/\/.+/.test(v);
      }, msg),
    ]);

const optionalUrlField = (msg: string) =>
  z
    .string()
    .optional()
    .refine((v) => {
      if (!v) return true;
      return /^https?:\/\/.+/.test(v);
    }, msg);

export const addBlogSchema = z.object({
  focusKeywords: z.string().max(255).nonempty("Focus keywords are required"),

  metaDescription: z
    .string()
    .max(255)
    .nonempty("Meta description is required"),

  titleTag: z.string().max(255).nonempty("Title tag is required"),

  primaryImage: requiredUrlOrFileField("Primary image is required and must be a valid URL or file"),

  urlSlug: z
    .string()
    .min(1, "URL slug is required")
    .max(255)
    .regex(/^[a-z0-9\-]+$/, "Slug must be lowercase, numbers, and dashes only"),

  structuredDataMarkup: z
    .string()
    .nonempty("Structured data is required")
    .refine((val) => {
      try {
        JSON.parse(val);
        return true;
      } catch {
        return false;
      }
    }, "Structured data must be valid JSON"),

  ogTitle: z.string().max(255).nonempty("OG title is required"),
  ogDescription: z.string().max(255).nonempty("OG description is required"),
  ogType: z.string().max(100).nonempty("OG type is required"),
  ogSiteName: z.string().max(255).nonempty("OG site name is required"),

  ogImage: requiredUrlOrFileField("OG image is required and must be a valid URL or file"),
  ogUrl: urlField("OG URL is required and must be valid"),

  canonicalUrl: optionalUrlField("Canonical URL must be valid"),

  xTitle: z.string().max(255).nonempty("X title is required"),
  xDescription: z.string().max(255).nonempty("X description is required"),

  shortDescription: z
    .string()
    .nonempty("Short description is required"),

  markdownContent: z
    .string()
    .nonempty("Markdown content is required"),
});

// EDIT SCHEMA
export const editBlogSchema = addBlogSchema.extend({
  primaryImage: requiredUrlOrFileField("Primary image is required and must be a valid URL or file"),
  ogImage: requiredUrlOrFileField("OG image is required and must be a valid URL or file"),
  ogUrl: urlField("OG URL is required and must be valid"),
  canonicalUrl: optionalUrlField("Canonical URL must be valid"),
  structuredDataMarkup: z
    .string()
    .refine((val) => {
      if (!val) return true;
      try {
        JSON.parse(val);
        return true;
      } catch {
        return false;
      }
    }, "Structured data must be valid JSON")
    .optional(),
});

export type AddBlogForm = z.input<typeof addBlogSchema>;
export type AddBlogFormOutput = z.output<typeof addBlogSchema>;

export type EditBlogForm = z.input<typeof editBlogSchema>;
export type EditBlogFormOutput = z.output<typeof editBlogSchema>;