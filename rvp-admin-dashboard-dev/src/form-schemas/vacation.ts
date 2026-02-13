import { z } from "zod";

export const vacationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: z
    .string()
    .min(10, "Mobile must be 10 digits")
    .max(10, "Mobile must be 10 digits"),
  reason: z.string().min(1, "Reason is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  status: z.enum(["scheduled", "canceled", "completed"], {
    message: "Invalid status",
  }),
});

export type VacationFormData = z.infer<typeof vacationSchema>;
