"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Controller } from "react-hook-form";
import { toast } from "sonner";
import { addUser, updateUser, getRoles, getUserById } from "@/actions/user-access";
import { useQuery } from "@tanstack/react-query";
import { addUserSchema } from "@/form-schemas/user-access";
import { User, Mail, Lock, Eye, RefreshCw,  Check, ChevronsUpDown } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export default function AddUserModal({
  open,
  onOpenChange,
  onUserAdded,
  roles: propRoles = [],
  editUserId = null,
}) {
  const isEditMode = !!editUserId;
  // Fetch roles if not provided
  const { data: fetchedRoles = [] } = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => {
      const result = await getRoles();
      return result.success ? result.data : [];
    },
    enabled: propRoles.length === 0,
  });

  // Normalize roles - handle both string array and object array
  const roles = propRoles.length > 0 
    ? (typeof propRoles[0] === 'string' 
        ? propRoles.map((r, idx) => ({ id: idx + 1, label: r }))
        : propRoles)
    : fetchedRoles;

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rolePopoverOpen, setRolePopoverOpen] = useState(false);

  // Fetch user data if editing
  const { data: userData, refetch: refetchUserData } = useQuery({
    queryKey: ["user", editUserId],
    queryFn: async () => {
      if (!editUserId) return null;
      const result = await getUserById(editUserId);
      return result.success ? result.data : null;
    },
    enabled: isEditMode && !!editUserId && open,
    refetchOnMount: true,
    staleTime: 0, // Always consider data stale to force refetch
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addUserSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      roleId: "",
    },
  });

  // Refetch user data when modal opens in edit mode
  useEffect(() => {
    if (isEditMode && editUserId && open) {
      refetchUserData();
    }
  }, [open, isEditMode, editUserId, refetchUserData]);

  // Populate form when user data is loaded
  useEffect(() => {
    if (userData && open && isEditMode) {
      setValue("username", userData.username);
      setValue("email", userData.email);
      setValue("password", ""); // Leave password empty in edit mode
      setValue("roleId", String(userData.roleId));
    } else if (!isEditMode && open) {
      // Reset form when opening in add mode
      handleReset();
    }
  }, [userData, open, isEditMode, setValue]);

  const passwordValue = watch("password");

  const generatePassword = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    const password = Array.from({ length: 12 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
    setValue("password", password);
  };

  const handleReset = () => {
    reset();
    setShowPassword(false);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // If editing and password is empty, send empty string (updateUser will skip it)
      const formData = data;
      
      const result = isEditMode
        ? await updateUser(editUserId, formData)
        : await addUser(formData);
      
      if (result.success) {
        toast.success(result.message);
        handleReset();
        onOpenChange(false);
        onUserAdded?.();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(isEditMode ? "Failed to update user" : "Failed to add user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    handleReset();
    onOpenChange(false);
  };

  // Convert roles to options format for HookFormSelect
  const roleOptions = roles.map((role) => ({
    value: String(role.id),
    label: typeof role === 'string' ? role : role.label,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]  overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit User" : "Add New User"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div className="rounded-xl p-6 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Username */}
              <div>
                <Field>
                  <FieldLabel htmlFor="username" className={cn("required")}>
                    Username
                  </FieldLabel>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none z-10" />
                    <Controller
                      name="username"
                      control={control}
                      render={({ field, fieldState }) => (
                        <>
                          <Input
                            {...field}
                            id="username"
                            placeholder="John Doe"
                            className="pl-10"
                            aria-invalid={fieldState.invalid}
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </>
                      )}
                    />
                  </div>
                </Field>
              </div>

              {/* Email */}
              <div>
                <Field>
                  <FieldLabel htmlFor="email" className={cn("required")}>
                    Email
                  </FieldLabel>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none z-10" />
                    <Controller
                      name="email"
                      control={control}
                      render={({ field, fieldState }) => (
                        <>
                          <Input
                            {...field}
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            className="pl-10"
                            aria-invalid={fieldState.invalid}
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </>
                      )}
                    />
                  </div>
                </Field>
              </div>

              {/* Password */}
              <div>
                <Field>
                  <FieldLabel htmlFor="password" className={cn(!isEditMode && "required")}>
                    Password
                  </FieldLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none z-10" />
                    <Controller
                      name="password"
                      control={control}
                      render={({ field, fieldState }) => (
                        <>
                          <Input
                            {...field}
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder={isEditMode ? "Leave empty to keep current password" : "Enter password"}
                            className="pl-10 pr-20"
                            aria-invalid={fieldState.invalid}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2 z-10">
                            <RefreshCw
                              onClick={generatePassword}
                              className="h-4 w-4 cursor-pointer text-gray-400 hover:text-green-600 transition-colors"
                              aria-label="Generate password"
                            />
                            <Eye
                              onClick={() => setShowPassword(!showPassword)}
                              className="h-4 w-4 cursor-pointer text-gray-400 hover:text-green-600 transition-colors"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            />
                          </div>
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </>
                      )}
                    />
                  </div>
                </Field>
              </div>

              {/* Role */}
              <div>
                <Controller
                  name="roleId"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="roleId" className={cn("required")}>
                        Role
                      </FieldLabel>
                      <div className="relative">
                        <Popover open={rolePopoverOpen} onOpenChange={setRolePopoverOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              role="combobox"
                              aria-expanded={rolePopoverOpen}
                              className={cn(
                                "w-full justify-between pl-10 h-10",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? roleOptions.find((option) => option.value === field.value)?.label
                                : "Select a role"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search role..." />
                              <CommandList>
                                <CommandEmpty>No role found.</CommandEmpty>
                                <CommandGroup>
                                  {roleOptions.map((option) => (
                                    <CommandItem
                                      key={option.value}
                                      value={option.label}
                                      keywords={[option.value]}
                                      onSelect={() => {
                                        field.onChange(
                                          option.value === field.value ? "" : option.value
                                        );
                                        setRolePopoverOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === option.value ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {option.label}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </div>
                    </Field>
                  )}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              {isSubmitting 
                ? (isEditMode ? "Updating..." : "Adding...") 
                : (isEditMode ? "Update User" : "Add User")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

