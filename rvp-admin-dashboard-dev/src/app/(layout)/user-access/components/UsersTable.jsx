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
import { Pencil, Trash2 } from "lucide-react";
import Loading from "@/components/loading";

export default function UsersTable({
  users,
  isLoading,
  onEdit,
  onDelete,
}) {
  const [actionLoading, setActionLoading] = useState(null);

  const handleEditClick = async (userId) => {
    setActionLoading({ id: userId, type: "edit" });
    try {
      await onEdit(userId);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteClick = async (user) => {
    setActionLoading({ id: user.id, type: "delete" });
    try {
      await onDelete(user);
    } finally {
      setActionLoading(null);
    }
  };

  const columns = [
    { key: "id", label: "ID", width: "80px" },
    { key: "name", label: "Name", width: "200px" },
    { key: "email", label: "Email", width: "250px" },
    { key: "role", label: "Role", width: "150px" },
    { key: "actions", label: "Actions", width: "120px" },
  ];

  const renderCell = (key, user) => {
    switch (key) {
      case "id":
        return user.id;

      case "name":
        return <div className="text-sm font-medium">{user.name}</div>;

      case "email":
        return <div className="text-sm text-gray-600">{user.email || "Not Provided"}</div>;

      case "role":
        return (
          <span className="inline-block rounded-full px-3 py-1 text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
            {user.role}
          </span>
        );

      case "actions":
        const isEditLoading =
          actionLoading?.id === user.id && actionLoading?.type === "edit";
        const isDeleteLoading =
          actionLoading?.id === user.id && actionLoading?.type === "delete";
        const isAnyLoading = actionLoading?.id === user.id;

        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              className="bg-transparent text-blue-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleEditClick(user.id)}
              disabled={isAnyLoading}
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
              onClick={() => handleDeleteClick(user)}
              disabled={isAnyLoading}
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
          ) : users.length > 0 ? (
            users.map((user) => (
              <TableRow key={user.id} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="text-center"
                  >
                    {renderCell(col.key, user)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-8 text-center">
                No users found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

