"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Eye } from "lucide-react";
import Loading from "@/components/loading";

export default function RolesTable({
  roles,
  isLoading,
  onEdit,
  onDelete,
  onView,
}) {
  const [actionLoading, setActionLoading] = useState(null);

  const handleEditClick = async (roleId) => {
    setActionLoading({ id: roleId, type: "edit" });
    try {
      await onEdit(roleId);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteClick = async (role) => {
    setActionLoading({ id: role.id, type: "delete" });
    try {
      await onDelete(role);
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewClick = async (role) => {
    setActionLoading({ id: role.id, type: "view" });
    try {
      if (onView) {
        await onView(role);
      }
    } finally {
      // Small delay to show loading state
      setTimeout(() => setActionLoading(null), 300);
    }
  };

  const columns = [
    { key: "id", label: "ID", width: "80px" },
    { key: "role", label: "Role", width: "200px" },
    { key: "permissions", label: "Permissions", width: "400px" },
    { key: "actions", label: "Actions", width: "150px" },
  ];

  const renderCell = (key, role) => {
    switch (key) {
      case "id":
        return role.id;

      case "role":
        return (
          <div className="text-sm font-medium">{role.label}</div>
        );

      case "permissions":
        const permissions = role.permissions || [];
        if (permissions.length === 0) {
          return (
            <span className="text-sm text-gray-500 italic">No permissions</span>
          );
        }
        return (
          <div className="flex flex-wrap gap-1">
            {permissions.slice(0, 5).map((permission, idx) => (
              <span
                key={idx}
                className="inline-block rounded-full px-2 py-1 text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
              >
                {permission}
              </span>
            ))}
            {permissions.length > 5 && (
              <span className="inline-block rounded-full px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                +{permissions.length - 5} more
              </span>
            )}
          </div>
        );

      case "actions":
        const isViewLoading =
          actionLoading?.id === role.id && actionLoading?.type === "view";
        const isEditLoading =
          actionLoading?.id === role.id && actionLoading?.type === "edit";
        const isDeleteLoading =
          actionLoading?.id === role.id && actionLoading?.type === "delete";
        const isAnyLoading = actionLoading?.id === role.id;

        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              className="border border-blue-600 bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleViewClick(role)}
              disabled={isAnyLoading}
            >
              {isViewLoading ? (
                <>
                  <svg className="mr-1 h-4 w-4 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  View
                </>
              ) : (
                <>
                  <Eye className="mr-1 h-4 w-4" /> View
                </>
              )}
            </Button>
            <Button
              size="sm"
              className="bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleEditClick(role.id)}
              disabled={isAnyLoading}
              title="Edit Role"
            >
              {isEditLoading ? (
                <svg
                  className="h-4 w-4 animate-spin text-blue-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <Pencil className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="sm"
              className="border border-red-600 bg-transparent text-red-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleDeleteClick(role)}
              disabled={isAnyLoading}
              title="Delete Role"
            >
              {isDeleteLoading ? (
                <svg
                  className="h-4 w-4 animate-spin text-red-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mt-4 overflow-x-auto rounded-md border">
      <Table className="min-w-[800px] table-fixed">
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                style={{ width: col.width, minWidth: col.width }}
                className="text-center"
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-20 text-center">
                <Loading />
              </TableCell>
            </TableRow>
          ) : roles.length > 0 ? (
            roles.map((role) => (
              <TableRow key={role.id} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="text-center"
                  >
                    {renderCell(col.key, role)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-8 text-center">
                No roles found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

