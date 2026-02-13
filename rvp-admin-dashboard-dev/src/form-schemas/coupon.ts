import { z } from "zod";
import { editImageSchema, imageSchema } from "./utils";

export const couponSchema = z
  .object({
    img: imageSchema,
    title: z
      .string()
      .min(1, "Title is required")
      .max(100, "Title must be less than 100 characters"),
    code: z
      .string()
      .min(1, "Coupon code is required")
      .max(10, "Code must be less than 10 characters")
      .regex(/^[A-Z0-9%]+$/, "Code must be uppercase letters, numbers, or %"),
    description: z
      .string()
      .max(500, "Description must be less than 500 characters"),
    status: z.enum(["0", "1"], " Select Status "),
    startDate: z
      .string()
      .min(1, "Start date is required")
      .refine((date) => !isNaN(Date.parse(date)), "Invalid start date"),
    endDate: z
      .string()
      .min(1, "End date is required")
      .refine((date) => !isNaN(Date.parse(date)), "Invalid end date"),
    amountType: z.enum(["fixed", "percent"], "Select Amount type "),
    amount: z
      .string()
      .min(1, "Amount is required")
      .refine(
        (val) => !isNaN(Number(val)) && Number(val) > 0,
        "Amount must be greater than 0",
      ),
    minOrderAmount: z
      .string()
      .min(1, "Min order amount is required")
      .refine(
        (val) => !isNaN(Number(val)) && Number(val) > 0,
        "Min order amount must be greater than 0",
      ),
    maxDiscountAmount: z
      .string()
      .refine(
        (val) => val === "" || (!isNaN(Number(val)) && Number(val) > 0),
        "Max discount must be greater than 0",
      ),
    limitPerCustomer: z
      .string()
      .refine(
        (val) => val === "" || (!isNaN(Number(val)) && Number(val) > 0),
        "Limit must be greater than 0",
      ),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end >= start;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    },
  );

export const editCouponSchema = z.object({
  ...couponSchema.shape,
  img: editImageSchema,
});

export type CouponForm = z.input<typeof couponSchema>;
export type CouponFormOutput = z.output<typeof couponSchema>;

export type EditCouponForm = z.input<typeof editCouponSchema>;
export type EditCouponFormOutput = z.output<typeof editCouponSchema>;
