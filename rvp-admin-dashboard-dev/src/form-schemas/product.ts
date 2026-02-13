import z from "zod";
import { imageSchema } from "./utils";

export const productUnitsSchema = z.enum(
  ["kg", "gm", "ltr", "ml", "pieces", "packet", "box"],
  "Please select a unit",
);

// Base variant schema without refinements (for extending)
const productVariantBaseSchema = z.object({
  name: z.string().nonempty("Please provide variant name"),
  quantity: z.coerce
    .number<number>("Please provide quantity")
    .nonnegative("Quantity must be a non-negative number")
    .nonoptional("Please provide quantity"),
  unit: productUnitsSchema,
  packOf: z.coerce
    .number<number>()
    .nonnegative("Pack of must be a non-negative number")
    .optional(),
  cityId: z.string("Please select city").nonempty("Please provide city"),
  inventoryWithFarmlokal: z.coerce
    .number<number>("Please provide inventory")
    .nonnegative("Inventory must be a non-negative number")
    .nonoptional("Please provide inventory"),
  inventoryWithRider: z.coerce
    .number<number>("Please provide inventory")
    .nonnegative("Inventory must be a non-negative number")
    .nonoptional("Please provide inventory"),
  inventoryWithBrand: z.coerce
    .number<number>("Please provide inventory")
    .nonnegative("Inventory must be a non-negative number")
    .nonoptional("Please provide inventory"),
  expiry: z
    .date()
    .min(new Date(), "Expiry date must be in the future")
    .optional(),
  skuCode: z.string().optional(),
  shippingWeight: z.coerce
    .number<number>()
    .nonnegative("Shipping weight must be a non-negative number")
    .optional(),
  tax: z.coerce
    .number<number>()
    .nonnegative("Tax must be a non-negative number")
    .default(0),
  price: z.coerce
    .number<number>("Please provide price")
    .positive("Product price must be greater than 0")
    .nonoptional("Please provide price"),
  costPrice: z.coerce
    .number<number>("Please provide cost price")
    .nonnegative("Cost price must be a non-negative number")
    .nonoptional("Please provide cost price"),
  // Subscription fields - use default(0) to avoid undefined/controlled issues
  // Required validation is done at product level based on canBeSubscribed
  subscriptionPrice: z.coerce
    .number<number>()
    .nonnegative("Subscription price must be a non-negative number")
    .default(0),
  subscriptionCostPrice: z.coerce
    .number<number>()
    .nonnegative("Subscription cost price must be a non-negative number")
    .default(0),
  membersPrice: z.coerce
    .number<number>("Please provide membership price")
    .nonnegative("Membership price must be a non-negative number")
    .nonoptional("Please provide membership price"),
  membersSubscriptionPrice: z.coerce
    .number<number>()
    .nonnegative("Membership subscription price must be a non-negative number")
    .default(0),
  discount: z.coerce
    .number<number>("Please provide discount")
    .nonnegative("Discount must be greater than or equal to 0")
    .nonoptional("Please provide discount"),
  image: imageSchema.optional(),
  // Sale settings - frontend only, optional
  sale: z
    .object({
      enabled: z.preprocess(
        (val) => {
          if (val === 1 || val === true) return true;
          if (val === 0 || val === false) return false;
          return val;
        },
        z.boolean().default(false)
      ),
      type: z.enum(["PRICE", "PERCENT"]).optional(),
      percent: z.preprocess(
        (val) => {
          // Handle empty string, null, undefined - return undefined
          if (val === "" || val === null || val === undefined) return undefined;
          // Try to convert to number
          const num = Number(val);
          // Return undefined if not a valid number, otherwise return the number
          return isNaN(num) ? undefined : num;
        },
        z.number().optional(),
      ),
      salePrice: z.preprocess(
        (val) => {
          // Handle empty string, null, undefined - return undefined
          if (val === "" || val === null || val === undefined) return undefined;
          // Try to convert to number
          const num = Number(val);
          // Return undefined if not a valid number, otherwise return the number
          return isNaN(num) ? undefined : num;
        },
        z
          .number()
          .positive("Sale price must be greater than 0")
          .optional(),
      ),
      saleSubscriptionPrice: z.coerce
        .number<number>()
        .positive("Sale subscription price must be greater than 0")
        .optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    })
    .optional(),
});

// Price fields required for validation
interface PriceFields {
  price: number;
  costPrice: number;
  membersPrice: number;
  subscriptionPrice: number;
  subscriptionCostPrice: number;
  membersSubscriptionPrice: number;
}

// Helper function to add price validation refinements to any variant schema
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addPriceValidations<T extends z.ZodObject<any>>(schema: T) {
  return schema
    // Cost price must be less than product price
    .refine(
      (data) => (data as PriceFields).costPrice < (data as PriceFields).price,
      {
      message: "Cost price must be less than product price",
      path: ["costPrice"],
      },
    )
    // Member price must be less than or equal to product price
    .refine(
      (data) =>
        (data as PriceFields).membersPrice <= (data as PriceFields).price,
      {
      message: "Member price must be less than or equal to product price",
      path: ["membersPrice"],
      },
    )
    // Subscription price must be less than or equal to product price (skip if subscription price is 0)
    .refine(
      (data) => {
        const d = data as PriceFields;
        if (d.subscriptionPrice === 0) return true; // Skip validation when not using subscriptions
        return d.subscriptionPrice <= d.price;
      },
      {
        message:
          "Subscription price must be less than or equal to product price",
      path: ["subscriptionPrice"],
      },
    )
    // Subscription cost price must be less than or equal to subscription price (skip if either is 0)
    .refine(
      (data) => {
        const d = data as PriceFields;
        if (d.subscriptionPrice === 0 || d.subscriptionCostPrice === 0) return true;
        return d.subscriptionCostPrice <= d.subscriptionPrice;
      },
      {
      message:
        "Subscription cost price must be less than or equal to subscription price",
      path: ["subscriptionCostPrice"],
      },
    )
    // Member subscription price must be less than member price (skip if member subscription price is 0)
    .refine(
      (data) => {
        const d = data as PriceFields;
        if (d.membersSubscriptionPrice === 0) return true; // Skip validation when not using subscriptions
        return d.membersSubscriptionPrice < d.membersPrice;
      },
      {
      message: "Member subscription price must be less than member price",
      path: ["membersSubscriptionPrice"],
      },
    )
    // Sale validations
    .refine(
      (data: any) => {
        if (!data.sale?.enabled) return true;
        // If sale is enabled, type is required
        return data.sale.type === "PRICE" || data.sale.type === "PERCENT";
      },
      {
        message: "Please select discount type",
        path: ["sale", "type"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled) return true;
        // Sale price is required when sale is enabled and type is PRICE
        if (data.sale.type === "PRICE") {
          return data.sale.salePrice !== undefined && data.sale.salePrice > 0;
        }
        // For PERCENT type, sale price is calculated automatically
        return true;
      },
      {
        message: "Please provide sale price",
        path: ["sale", "salePrice"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled || !data.sale?.salePrice) return true;
        // Sale price must be less than regular price
        return data.sale.salePrice < data.price;
      },
      {
        message: "Sale price must be less than regular price",
        path: ["sale", "salePrice"],
      },
    )
    .refine(
      (data: any) => {
        if (
          !data.sale?.enabled ||
          !data.sale?.saleSubscriptionPrice ||
          data.subscriptionPrice === 0
        )
          return true;
        // Sale subscription price must be less than regular subscription price
        return data.sale.saleSubscriptionPrice < data.subscriptionPrice;
      },
      {
        message:
          "Sale subscription price must be less than regular subscription price",
        path: ["sale", "saleSubscriptionPrice"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled) return true;
        // Start date is required when sale is enabled
        return data.sale.startDate !== undefined;
      },
      {
        message: "Please provide sale start date",
        path: ["sale", "startDate"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled) return true;
        // End date is required when sale is enabled
        return data.sale.endDate !== undefined;
      },
      {
        message: "Please provide sale end date",
        path: ["sale", "endDate"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled || !data.sale?.startDate || !data.sale?.endDate)
          return true;
        // End date must be greater than or equal to start date
        return data.sale.endDate >= data.sale.startDate;
      },
      {
        message: "Sale end date must be greater than or equal to start date",
        path: ["sale", "endDate"],
      },
    )
    .refine(
      (data: any) => {
        if (!data.sale?.enabled || data.sale?.type !== "PERCENT") return true;
        // Percent is required when PERCENT type is selected
        // Check if percent is a valid number between 1 and 90
        const percent = data.sale.percent;
        if (percent === undefined || percent === null || percent === "") {
          return false; // Percent is required when PERCENT type is selected
        }
        const percentNum = Number(percent);
        return (
          !isNaN(percentNum) &&
          isFinite(percentNum) &&
          percentNum >= 1 &&
          percentNum <= 90
        );
      },
      {
        message: "Please provide sale percentage (1-90%)",
        path: ["sale", "percent"],
      },
    );
}

// Variant schema with refinements for add product
export const productVariantSchema = addPriceValidations(productVariantBaseSchema);

// Extended base schema for edit (before adding refinements)
// variantId and membershipId are optional to allow adding new variants during edit
const editProductVariantBaseSchema = productVariantBaseSchema.extend({
  variantId: z.number().optional(),
  membershipId: z.number().optional(),
  image: z.union([imageSchema, z.string()]).optional(),
});

// Variant schema with refinements for edit product
export const editProductVariantSchema = addPriceValidations(
  editProductVariantBaseSchema,
);

export const productAttributesSchema = z.object({
  fatContent: z.coerce
    .number<number>()
    .nonnegative("Fat content must be a non-negative number")
    .optional(),
  solidsNonFat: z.coerce
    .number<number>()
    .nonnegative("SNF must be a non-negative number")
    .optional(),
  water: z.coerce
    .number<number>()
    .nonnegative("Water must be a non-negative number")
    .optional(),
});

// Base add product schema
const addProductBaseSchema = z.object({
  name: z
    .string("Please provide product name")
    .nonempty("Please provide product name"),
  supplier: z.coerce
    .number("Please select supplier")
    .nonoptional("Please select supplier"),
  status: z
    .literal(["0", "1"])
    .nonoptional("Please select status")
    .default("0"),
  superCatId: z.coerce
    .number("Please select super category")
    .nonoptional("Please select super category"),
  subCatId: z.coerce
    .number("Please select sub category")
    .nonoptional("Please select sub category"),
  childCatId: z
    .union([z.coerce.number("Please select child category"), z.literal("null")])
    .nonoptional("Please select child category or choose Not Applicable"),
  shelfLife: z.coerce
    .number<number>()
    .nonnegative("Shelf life must be a non-negative number")
    .optional(),
  primaryImage: imageSchema.nonoptional("Please provide primary image"),
  moreImages: z
    .array(imageSchema)
    .max(4, "Only 4 images are allowed")
    .optional(),
  slugUrl: z.string().nonempty("Please provide slug URL"),
  canonicalUrl: z.string().optional(),
  description: z
    .string("Please provide description for the product")
    .nonempty("Please provide description for the product"),
  metaDescription: z
    .string("Please provide meta description")
    .nonempty("Please provide meta description"),
  ogDescription: z
    .string("Please provide og description")
    .nonempty("Please provide og description"),
  focusKeyword: z
    .string("Please provide focus keyword")
    .nonempty("Please provide focus keyword"),
  ogTitle: z
    .string("Please provide og title")
    .nonempty("Please provide og title"),
  ogImage: imageSchema.nonoptional("Please provide og image"),
  altName: z
    .string("Please provide alt name for images")
    .nonempty("Please provide alt name for images"),
  structuredData: z
    .string("Please provide structured data markup")
    .nonempty("Please provide structured data markup"),
  canBeSubscribed: z.coerce.number().min(0).max(1).default(0),
  variants: z
    .array(productVariantSchema)
    .min(1, "Please provide default variant atleast"),
  attributes: productAttributesSchema.optional(),
});

// Add subscription field validation when canBeSubscribed is 1
export const addProductSchema = addProductBaseSchema.superRefine((data, ctx) => {
  if (data.canBeSubscribed === 1) {
    data.variants.forEach((variant, index) => {
      if (!variant.subscriptionPrice || variant.subscriptionPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide subscription price",
          path: ["variants", index, "subscriptionPrice"],
        });
      }
      if (!variant.subscriptionCostPrice && variant.subscriptionCostPrice !== 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide subscription cost price",
          path: ["variants", index, "subscriptionCostPrice"],
        });
      }
      if (!variant.membersSubscriptionPrice || variant.membersSubscriptionPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide membership subscription price",
          path: ["variants", index, "membersSubscriptionPrice"],
        });
      }
    });
  }
});

// Base edit product schema
const editProductBaseSchema = z.object({
  name: z
    .string("Please provide product name")
    .nonempty("Please provide product name"),
  supplier: z.coerce
    .number("Please select supplier")
    .nonoptional("Please select supplier"),
  status: z
    .literal(["0", "1"])
    .nonoptional("Please select status")
    .default("0"),
  superCatId: z.coerce
    .number("Please select super category")
    .nonoptional("Please select super category"),
  subCatId: z.coerce
    .number("Please select sub category")
    .nonoptional("Please select sub category"),
  childCatId: z
    .union([z.coerce.number("Please select child category"), z.literal("null")])
    .nonoptional("Please select child category or choose Not Applicable"),
  shelfLife: z.coerce
    .number<number>()
    .nonnegative("Shelf life must be a non-negative number")
    .optional(),
  primaryImage: z
    .union([imageSchema, z.string()])
    .nonoptional("Please provide primary image"),
  moreImages: z
    .array(z.union([imageSchema, z.string()]))
    .max(4, "Only 4 images are allowed")
    .optional(),
  slugUrl: z.string().nonempty("Please provide slug URL"),
  canonicalUrl: z.string().optional(),
  description: z
    .string("Please provide description for the product")
    .nonempty("Please provide description for the product"),
  metaDescription: z
    .string("Please provide meta description")
    .nonempty("Please provide meta description"),
  ogDescription: z
    .string("Please provide og description")
    .nonempty("Please provide og description"),
  focusKeyword: z
    .string("Please provide focus keyword")
    .nonempty("Please provide focus keyword"),
  ogTitle: z
    .string("Please provide og title")
    .nonempty("Please provide og title"),
  ogImage: z
    .union([imageSchema, z.string()])
    .nonoptional("Please provide og image"),
  altName: z
    .string("Please provide alt name for images")
    .nonempty("Please provide alt name for images"),
  structuredData: z
    .string("Please provide structured data markup")
    .nonempty("Please provide structured data markup"),
  canBeSubscribed: z.coerce.number().min(0).max(1).default(0),
  variants: z
    .array(editProductVariantSchema)
    .min(1, "Please provide default variant atleast"),
  attributes: productAttributesSchema.optional(),
});

// Add subscription field validation when canBeSubscribed is 1
export const editProductSchema = editProductBaseSchema.superRefine((data, ctx) => {
  if (data.canBeSubscribed === 1) {
    data.variants.forEach((variant, index) => {
      if (!variant.subscriptionPrice || variant.subscriptionPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide subscription price",
          path: ["variants", index, "subscriptionPrice"],
        });
      }
      if (!variant.subscriptionCostPrice && variant.subscriptionCostPrice !== 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide subscription cost price",
          path: ["variants", index, "subscriptionCostPrice"],
        });
      }
      if (!variant.membersSubscriptionPrice || variant.membersSubscriptionPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please provide membership subscription price",
          path: ["variants", index, "membersSubscriptionPrice"],
        });
      }
    });
  }
});

export type AddProductForm = z.input<typeof addProductSchema>;
export type EditProductForm = z.input<typeof editProductSchema>;

export type AddProductFormOutput = z.output<typeof addProductSchema>;
export type EditProductFormOutput = z.output<typeof editProductSchema>;
