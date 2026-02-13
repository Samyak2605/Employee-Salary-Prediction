"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";
import UsersTable from "./UsersTable";
import RolesTable from "./RolesTable";
import AddRoleModal from "./AddRoleModal";
import AddUserModal from "./AddUserModal";
import ViewRoleModal from "./ViewRoleModal";
import { toast } from "sonner";
import { getUsers, getRoles, deleteUser, deleteRole } from "@/actions/user-access";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const UserAccessManagement = () => {
  const queryClient = useQueryClient();
  const [addRoleModalOpen, setAddRoleModalOpen] = useState(false);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [viewRoleModalOpen, setViewRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [editRoleId, setEditRoleId] = useState(null);
  const [editUserId, setEditUserId] = useState(null);
  const [activeTab, setActiveTab] = useState("users");

  // Fetch users
  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const result = await getUsers();
      if (!result.success) {
        toast.error(result.message || "Failed to fetch users");
        return [];
      }
      return result.data || [];
    },
  });

  // Fetch roles
  const {
    data: rolesData,
    isLoading: rolesLoading,
  } = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => {
      const result = await getRoles();
      if (!result.success) {
        toast.error(result.message || "Failed to fetch roles");
        return [];
      }
      return result.data || [];
    },
  });

  const handleEditUser = (userId) => {
    setEditUserId(userId);
    setAddUserModalOpen(true);
  };

  const handleDeleteUser = async (user) => {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      const result = await deleteUser(user.id);
      if (result.success) {
        toast.success(result.message);
        refetchUsers();
      } else {
        toast.error(result.message);
      }
    }
  };

  const handleRoleAdded = async () => {
    // Invalidate and refetch roles to get updated data
    await queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    await queryClient.invalidateQueries({ queryKey: ["role"] });
    await queryClient.invalidateQueries({ queryKey: ["users-by-role"] });
    refetchUsers();
    setEditRoleId(null);
  };

  const handleUserAdded = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    queryClient.invalidateQueries({ queryKey: ["user"] });
    refetchUsers();
    setEditUserId(null);
  };

  const handleRoleModalClose = (open) => {
    if (!open) {
      setEditRoleId(null);
    }
    setAddRoleModalOpen(open);
  };

  const handleUserModalClose = (open) => {
    if (!open) {
      setEditUserId(null);
    }
    setAddUserModalOpen(open);
  };

  const handleEditRole = (roleId) => {
    setEditRoleId(roleId);
    setAddRoleModalOpen(true);
  };

  const handleDeleteRole = async (role) => {
    if (confirm(`Are you sure you want to delete role "${role.label}"?`)) {
      const result = await deleteRole(role.id);
      if (result.success) {
        toast.success(result.message);
        queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
        queryClient.invalidateQueries({ queryKey: ["role"] });
        queryClient.invalidateQueries({ queryKey: ["users-by-role"] });
        refetchUsers();
      } else {
        toast.error(result.message);
      }
    }
  };

  const handleViewRole = (role) => {
    setSelectedRole(role);
    setViewRoleModalOpen(true);
  };

  return (
    <div className="min-h-screen space-y-7">
      <div className="flex flex-col flex-wrap items-start justify-between gap-4 lg:flex-row lg:items-center">
        {/* Tabs */}
        <div className="flex w-full flex-wrap gap-2 lg:w-auto">
          <Button
            variant="outline"
            onClick={() => setActiveTab("users")}
            className={`flex-1 text-xs sm:flex-none sm:text-sm lg:text-base ${
              activeTab === "users"
                ? "border-green-600 bg-white text-green-600"
                : ""
            }`}
          >
            Users
          </Button>

          <Button
            variant="outline"
            onClick={() => setActiveTab("roles")}
            className={`flex-1 text-xs sm:flex-none sm:text-sm lg:text-base ${
              activeTab === "roles"
                ? "border-green-600 bg-white text-green-600"
                : ""
            }`}
          >
            Roles
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="flex w-full flex-wrap gap-2 sm:gap-3 lg:w-auto">
          <Button
            onClick={() => setAddRoleModalOpen(true)}
            className="bg-white border border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <Shield className="mr-2 h-4 w-4" />
            Add Role
          </Button>
          <Button
            onClick={() => setAddUserModalOpen(true)}
            className="border border-green-600 text-green-600 bg-white hover:bg-green-50"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "users" && (
        <UsersTable
          users={usersData || []}
          isLoading={usersLoading}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
        />
      )}
      {activeTab === "roles" && (
        <RolesTable
          roles={rolesData || []}
          isLoading={rolesLoading}
          onEdit={handleEditRole}
          onDelete={handleDeleteRole}
          onView={handleViewRole}
        />
      )}

      {/* Modals */}
      <AddRoleModal
        open={addRoleModalOpen}
        onOpenChange={handleRoleModalClose}
        onRoleAdded={handleRoleAdded}
        editRoleId={editRoleId}
      />

      <AddUserModal
        open={addUserModalOpen}
        onOpenChange={handleUserModalClose}
        onUserAdded={handleUserAdded}
        roles={rolesData || []}
        editUserId={editUserId}
      />

      <ViewRoleModal
        open={viewRoleModalOpen}
        onOpenChange={setViewRoleModalOpen}
        role={selectedRole}
      />
    </div>
  );
};

export default UserAccessManagement;
