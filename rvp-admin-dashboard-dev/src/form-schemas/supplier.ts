import { z } from "zod";
import { editImageSchema, imageSchema } from "./utils";

export const supplierSchema = z.object({
  name: z.string().nonempty("Supplier name is required"),
  phone: z
    .string()
    .length(10, "Phone number must be 10 digits")
    .nonempty("Supplier phone is required"),
  images: z.array(imageSchema).min(1, "At least one image is required"),
  status: z.enum(["0", "1"], "Please select a valid status"),
  verificationStatus: z.enum(
    ["pending", "verified", "rejected"],
    "Please select a verification status",
  ),
  supplierType: z.enum(["dairy", "vegetable", "brand"], {
    message: "Please select a supplier type",
  }),
  businessType: z.enum(["local_farmer", "local_business"], {
    message: "Please select a business type",
  }),
  description: z
    .string()
    .refine((val) => !val || val.length >= 15, {
      message: "Description must be at least 15 characters long",
    })
    .nonempty("Please provide description"),
  rating: z.coerce
    .number<number>()
    .nonnegative("Rating must be non negative")
    .min(0, "Rating must be greater than 0")
    .max(5, "Rating must be less than 5")
    .optional(),
  verificationComments: z.string().optional(),
  otherDetails: z.string().optional(),
  documentType: z.string().optional(),
  documentProof: imageSchema.optional(),
  addressType: z.string().nonempty("Address type is required"),
  address: z.string().nonempty("Address is required"),
  houseNumber: z.string().optional(),
  floor: z.string().optional(),
  building: z.string().optional(),
  landmark: z.string().optional(),
  regionId: z.coerce
    .number<number>()
    .nonnegative("Region Id must be non negative")
    .optional(),
  city: z.string().nonempty("City is required"),
  pincode: z.coerce
    .number<number>()
    .nonnegative("Please code must be non negative")
    .min(100000, "Pincode must be 6 digits")
    .max(999999, "Pincode must be 6 digits")
    .optional(),
  // SEO Fields
  slugUrl: z.string().nonempty("Slug URL is required"),
  canonicalUrl: z.string().optional(),
  focusKeyword: z.string().nonempty("Focus keyword is required"),
  metaDescription: z.string().nonempty("Meta description is required"),
  ogDescription: z.string().nonempty("OG description is required"),
  ogTitle: z.string().nonempty("OG title is required"),
  altName: z.string().nonempty("Alt name is required"),
  structuredData: z.string().optional(),
  ogImage: imageSchema.optional(),
});

export type SupplierFormData = z.input<typeof supplierSchema>;
export type SupplierFormOutput = z.output<typeof supplierSchema>;

export const editSupplierSchema = z.object({
  ...supplierSchema.shape,
  images: z
    .array(editImageSchema)
    .nonoptional("Please provide at least one image"),
  documentProof: editImageSchema.optional(),
  ogImage: editImageSchema.optional(),
});

export type EditSupplierFormData = z.input<typeof editSupplierSchema>;
export type EditSupplierFormOutput = z.output<typeof editSupplierSchema>;

// ====================== SUPPLIER ATTRIBUTES SCHEMA ======================

export const supplierAttributesSchema = z.object({
  aadharVerified: z.enum(["0", "1"], {
    message: "Aadhar verification status is required",
  }),
  cowQuantity: z.string().optional(),
  buffaloQuantity: z.string().optional(),
  chickenQuantity: z.string().optional(),
  roosterQuantity: z.string().optional(),
  goatQuantity: z.string().optional(),
});

export type SupplierAttributesFormType = z.infer<
  typeof supplierAttributesSchema
>;

// ============================= FARM SCHEMA ==============================

export const farmSchema = z
  .object({
    supplierType: z.enum(["dairy", "vegetable", "brand"]),
    images: z.array(imageSchema).max(5, "Maximum 5 images allowed").optional(),
    farmName: z.string().min(1, "Farm name is required"),
    status: z.enum(["1", "0"], "Status is required"),
    cattleBreeds: z.array(z.string()).optional(),
    totalCattleCount: z.coerce
      .number<number>()
      .nonnegative("Cattle count must be non negative")
      .optional(),
    milkProductionCapacity: z.coerce
      .number<number>()
      .nonnegative("Milk production capacity must be non negative")
      .optional(),
    farmVisitSupported: z
      .enum(["1", "0"], {
        message: "Farm visit supported is required",
      })
      .optional(),
    farmVisitActive: z
      .enum(["1", "0"], {
        message: "Is Farm Visit active?",
      })
      .optional(),
    farmVisitStartHours: z.string().optional(),
    farmVisitEndHours: z.string().optional(),
    addressType: z.string().nonempty("Address type is required"),
    address: z.string().nonempty("Address is required"),
    houseNumber: z.string().optional(),
    floor: z.string().optional(),
    building: z.string().optional(),
    landmark: z.string().optional(),
    regionId: z.coerce
      .number<number>()
      .nonnegative("Region Id must be non negative")
      .optional(),
    city: z.string().nonempty("City is required"),
    pincode: z.coerce
      .number<number>()
      .nonnegative("Please code must be non negative")
      .min(100000, "Pincode must be 6 digits")
      .max(999999, "Pincode must be 6 digits")
      .optional(),
  })
  .refine(
    (data) =>
      data.supplierType !== "dairy" ||
      (data.totalCattleCount !== undefined && data.totalCattleCount > 0),
    {
      message: "Please provide cattle count",
      path: ["totalCattleCount"],
    },
  )
  .refine(
    (data) =>
      data.supplierType !== "dairy" ||
      (data.milkProductionCapacity !== undefined &&
        data.milkProductionCapacity > 0),
    {
      message: "Please provide milk production capacity",
      path: ["milkProductionCapacity"],
    },
  );

export type FarmFormData = z.input<typeof farmSchema>;
export type FarmFormOutput = z.output<typeof farmSchema>;

export const editFarmSchema = z.object({
  ...farmSchema.shape,
  id: z.number().nonoptional("Please provide farm id"),
  images: z
    .array(editImageSchema)
    .max(5, "Maximum 5 images allowed")
    .optional(),
});

export type EditFarmFormData = z.input<typeof editFarmSchema>;
export type EditFarmFormOutput = z.output<typeof editFarmSchema>;
