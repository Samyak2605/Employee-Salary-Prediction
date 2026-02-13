import { z } from "zod";

// Permission arrays schema
const permissionArraySchema = z.array(z.string()).default([]);

// Add Role Schema
export const addRoleSchema = z.object({
  label: z.string().min(1, "Role name is required").max(255, "Role name is too long"),
  permissions: z.object({
    view: permissionArraySchema,
    add: permissionArraySchema,
    edit: permissionArraySchema,
    delete: permissionArraySchema,
  }).refine(
    (data) => {
      // At least one permission should be granted
      return (
        data.view.length > 0 ||
        data.add.length > 0 ||
        data.edit.length > 0 ||
        data.delete.length > 0
      );
    },
    {
      message: "Please grant at least one permission",
    }
  ),
});

export type AddRoleFormData = z.infer<typeof addRoleSchema>;

// Add User Schema
export const addUserSchema = z.object({
  username: z.string().min(1, "Username is required").max(255, "Username is too long"),
  email: z.string().email("Please enter a valid email address").max(255, "Email is too long"),
  password: z.union([
    z.string().min(6, "Password must be at least 6 characters").max(255, "Password is too long"),
    z.literal(""), // Allow empty string for edit mode
  ]),
  roleId: z.preprocess(
    (val) => {
      if (val === "" || val === undefined || val === null) return undefined;
      return typeof val === "string" ? Number(val) : val;
    },
    z.number().int().positive("Please select a role")
  ),
});

export type AddUserFormData = z.infer<typeof addUserSchema>;

// Edit User Schema
export const editUserSchema = z.object({
  username: z.string().min(1, "Username is required").max(255, "Username is too long").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").max(255, "Password is too long").optional(),
  roleId: z.number().int().positive("Please select a role").optional(),
});

export type EditUserFormData = z.infer<typeof editUserSchema>;

