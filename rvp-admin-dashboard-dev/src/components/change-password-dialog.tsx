"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HookFormPasswordInput } from "@/components/hook-form/hook-form-password-input";
import { changePasswordSchema, ChangePasswordFormType } from "@/form-schemas/change-password";
import { changePassword } from "@/actions/change-password";

interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
}: ChangePasswordDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormType>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // TanStack Query mutation for changing password
  const changePasswordMutation = useMutation({
    mutationFn: async (data: ChangePasswordFormType) => {
      return await changePassword(data);
    },
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      reset();
      onOpenChange(false);
      
      // Redirect to login page immediately using window.location for reliable redirect
      window.location.href = "/login";
    },
    onError: (error) => {
      console.error("Error changing password:", error);
      toast.error("An unexpected error occurred");
    },
  });

  const onSubmit = (data: ChangePasswordFormType) => {
    changePasswordMutation.mutate(data);
  };

  const onError = () => {
    console.log(errors);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new password.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-4">
          <div className="space-y-4">
            <HookFormPasswordInput
              required
              name="oldPassword"
              control={control}
              label="Current Password"
              placeholder="Enter current password"
            />

            <HookFormPasswordInput
              required
              name="newPassword"
              control={control}
              label="New Password"
              placeholder="Enter new password"
            />

            <HookFormPasswordInput
              required
              name="confirmPassword"
              control={control}
              label="Confirm New Password"
              placeholder="Confirm new password"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              disabled={changePasswordMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={changePasswordMutation.isPending}>
              {changePasswordMutation.isPending ? "Updating..." : "Update Password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

