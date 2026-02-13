"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getUsersByRole } from "@/actions/user-access";
import { useQuery } from "@tanstack/react-query";
import Loading from "@/components/loading";

export default function ViewRoleModal({ open, onOpenChange, role }) {
  const [isOpen, setIsOpen] = useState(open);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  const handleClose = () => {
    setIsOpen(false);
    onOpenChange(false);
  };

  // Fetch users with this role
  const {
    data: usersData,
    isLoading: usersLoading,
  } = useQuery({
    queryKey: ["users-by-role", role?.id],
    queryFn: async () => {
      if (!role?.id) return { success: true, data: [] };
      const result = await getUsersByRole(role.id);
      return result.data || [];
    },
    enabled: !!role?.id && isOpen,
  });

  if (!role) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            Role Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Role Information */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold border-b pb-2">
              Role Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium whitespace-nowrap">Role ID:</label>
                <div className="text-sm  px-3 py-2 rounded-md flex-1">
                  {role.id}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium whitespace-nowrap">Role Name:</label>
                <div className="text-sm  px-3 py-2 rounded-md flex-1">
                  {role.label || "-"}
                </div>
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2">
              Permissions ({role.permissions?.length || 0})
            </h3>
            {role.permissions && role.permissions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {role.permissions.map((permission, idx) => (
                  <span
                    key={idx}
                    className="inline-block rounded-full px-3 py-1 text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                  >
                    {permission}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm italic">No permissions assigned</p>
            )}
          </div>

          {/* Users with this Role */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2">
              Users with this Role ({usersData?.length || 0})
            </h3>
            {usersLoading ? (
              <div className="py-8 text-center">
                <Loading />
              </div>
            ) : usersData && usersData.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {usersData.map((user) => (
                  <span
                    key={user.id}
                    className="inline-block rounded-full px-3 py-1 text-sm font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                  >
                    {user.username}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm italic py-4">
                No users assigned to this role
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

