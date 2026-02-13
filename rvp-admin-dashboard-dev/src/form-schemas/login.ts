import z from "zod";

export const loginFormSchema = z.object({
  username: z.string().nonempty("Username is required"),
  password: z.string().nonempty("Password is required"),
  redirectTo: z.string().optional(),
});

export const loginFormDefaultvalues: LoginFormType = {
  username: "",
  password: "",
  redirectTo: "/dashboard",
};

export type LoginFormType = z.infer<typeof loginFormSchema>;
