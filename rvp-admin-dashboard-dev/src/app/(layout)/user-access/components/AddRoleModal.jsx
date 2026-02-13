"use client";

import { useState, useEffect, useCallback } from "react";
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
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import PermissionsTable from "./PermissionsTable";
import { pages } from "../pagesConfig";
import { toast } from "sonner";
import { addRole, updateRole, getRoleById } from "@/actions/user-access";
import { addRoleSchema } from "@/form-schemas/user-access";
import { useQuery } from "@tanstack/react-query";

export default function AddRoleModal({
  open,
  onOpenChange,
  onRoleAdded,
  editRoleId = null,
}) {
  const [viewPermissions, setViewPermissions] = useState([]);
  const [addPermissions, setAddPermissions] = useState([]);
  const [editPermissions, setEditPermissions] = useState([]);
  const [deletePermissions, setDeletePermissions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!editRoleId;

  // Fetch role data if editing
  const { data: roleData, refetch: refetchRoleData } = useQuery({
    queryKey: ["role", editRoleId],
    queryFn: async () => {
      if (!editRoleId) return null;
      const result = await getRoleById(editRoleId);
      return result.success ? result.data : null;
    },
    enabled: isEditMode && !!editRoleId && open,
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
    resolver: zodResolver(addRoleSchema),
    defaultValues: {
      label: "",
      permissions: {
        view: [],
        add: [],
        edit: [],
        delete: [],
      },
    },
  });

  // Define handleReset before useEffect hooks that use it
  const handleReset = useCallback(() => {
    reset();
    setViewPermissions([]);
    setAddPermissions([]);
    setEditPermissions([]);
    setDeletePermissions([]);
  }, [reset]);

  // Refetch role data when modal opens in edit mode
  useEffect(() => {
    if (isEditMode && editRoleId && open) {
      refetchRoleData();
    }
  }, [open, isEditMode, editRoleId, refetchRoleData]);

  // Populate form when role data is loaded
  useEffect(() => {
    if (roleData && open && isEditMode) {
      // Set form values
      setValue("label", roleData.label || "");
      
      // Set permission state arrays - ensure they are arrays and create new references
      const viewPerms = Array.isArray(roleData.permissions?.view) ? [...roleData.permissions.view] : [];
      const addPerms = Array.isArray(roleData.permissions?.add) ? [...roleData.permissions.add] : [];
      const editPerms = Array.isArray(roleData.permissions?.edit) ? [...roleData.permissions.edit] : [];
      const deletePerms = Array.isArray(roleData.permissions?.delete) ? [...roleData.permissions.delete] : [];
      
      // Update state arrays - set directly to trigger re-render
      setViewPermissions(viewPerms);
      setAddPermissions(addPerms);
      setEditPermissions(editPerms);
      setDeletePermissions(deletePerms);
      
      // Set form permissions
      setValue("permissions", {
        view: viewPerms,
        add: addPerms,
        edit: editPerms,
        delete: deletePerms,
      }, { shouldValidate: false, shouldDirty: false });
    } else if (!isEditMode && open) {
      // Reset form when opening in add mode
      handleReset();
    }
  }, [roleData, open, isEditMode, editRoleId, setValue, handleReset]);

  // Reset form when editRoleId changes (switching between roles) - only reset if switching to different role
  useEffect(() => {
    if (open && isEditMode && editRoleId) {
      // Only reset if we don't have roleData yet (data is loading)
      // This prevents clearing permissions after they've been set
      if (!roleData) {
        // Clear permissions state when switching roles (before new data loads)
        setViewPermissions([]);
        setAddPermissions([]);
        setEditPermissions([]);
        setDeletePermissions([]);
        reset({
          label: "",
          permissions: {
            view: [],
            add: [],
            edit: [],
            delete: [],
          },
        });
      }
    }
  }, [editRoleId, open, isEditMode, roleData, reset]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      // Reset when modal closes
      handleReset();
    }
  }, [open, handleReset]);

  // Watch permissions to sync with state
  const watchedPermissions = watch("permissions");

  // Sync form values with permission state
  const updatePermissions = () => {
    setValue("permissions", {
      view: viewPermissions,
      add: addPermissions,
      edit: editPermissions,
      delete: deletePermissions,
    }, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Ensure we use the latest permission state values
      const formData = {
        label: data.label,
        permissions: {
          view: viewPermissions,
          add: addPermissions,
          edit: editPermissions,
          delete: deletePermissions,
        },
      };

      const result = isEditMode
        ? await updateRole(editRoleId, formData)
        : await addRole(formData);
      
      if (result.success) {
        toast.success(result.message);
        handleReset();
        onOpenChange(false);
        onRoleAdded?.();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(isEditMode ? "Failed to update role" : "Failed to add role");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    handleReset();
    onOpenChange(false);
  };

  // Update form when permissions change
  const handlePermissionChange = () => {
    updatePermissions();
  };

  // Ensure permissions are synced before submission
  const handleFormSubmit = handleSubmit(async (data) => {
    // Sync permissions one more time before submitting to ensure latest state
    updatePermissions();
    // Use current state values for permissions
    await onSubmit({
      ...data,
      permissions: {
        view: viewPermissions,
        add: addPermissions,
        edit: editPermissions,
        delete: deletePermissions,
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit Role" : "Add New Role"}</DialogTitle>
        </DialogHeader>

        {isEditMode && !roleData ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-gray-500">Loading role data...</div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
          {/* Role Name Input */}
          <HookFormInput
            name="label"
            control={control}
            label="Role Name"
            placeholder="Enter role name (e.g., Admin, Manager)"
            required
          />

          {/* Permissions Table */}
          <div className="max-h-[400px] overflow-y-auto">
            <PermissionsTable
              key={`permissions-${editRoleId || 'new'}-${viewPermissions.join(',')}-${addPermissions.join(',')}-${editPermissions.join(',')}-${deletePermissions.join(',')}`}
              viewPermissions={viewPermissions}
              addPermissions={addPermissions}
              editPermissions={editPermissions}
              deletePermissions={deletePermissions}
              setViewPermissions={(setter) => {
                const newValue = typeof setter === 'function' ? setter(viewPermissions) : setter;
                setViewPermissions(newValue);
                setTimeout(handlePermissionChange, 0);
              }}
              setAddPermissions={(setter) => {
                const newValue = typeof setter === 'function' ? setter(addPermissions) : setter;
                setAddPermissions(newValue);
                setTimeout(handlePermissionChange, 0);
              }}
              setEditPermissions={(setter) => {
                const newValue = typeof setter === 'function' ? setter(editPermissions) : setter;
                setEditPermissions(newValue);
                setTimeout(handlePermissionChange, 0);
              }}
              setDeletePermissions={(setter) => {
                const newValue = typeof setter === 'function' ? setter(deletePermissions) : setter;
                setDeletePermissions(newValue);
                setTimeout(handlePermissionChange, 0);
              }}
              pages={pages}
            />
          </div>

          {errors.permissions && (
            <p className="text-sm text-red-600">{errors.permissions.message}</p>
          )}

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
                  : (isEditMode ? "Update Role" : "Add Role")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

