import { z } from "zod";

export const settingsSchema = z.object({
  signupCreditAmount: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  referralCreditAmount: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  minimumOrdersForSupplierRating: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  proximityRadius: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  minimumOrdersForProductRating: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  minimumOrderAmountForTesting: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  reviewCreditPerOrder: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  maxReviewCreditPerTransaction: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
  maxCreditPerTransaction: z.coerce
    .number<number>("Must be a number")
    .min(0, "Must be at least 0"),
});

export type SettingsFormType = z.infer<typeof settingsSchema>;
