import { z } from "zod";

export const addStockSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  variant: z.string().min(1, "Variant is required"),
  supplier: z.string().optional(),
  skuCode: z.string().optional(),
});

export type AddStockForm = z.infer<typeof addStockSchema>;
