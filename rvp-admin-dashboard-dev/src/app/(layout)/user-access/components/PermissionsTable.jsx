"use client";

import { useMemo } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
 RotateCcw,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

const PermissionsTable = ({
  viewPermissions,
  addPermissions,
  editPermissions,
  deletePermissions,
  setViewPermissions,
  setAddPermissions,
  setEditPermissions,
  setDeletePermissions,
  pages,
  onReset,
  onGrantAccess,
}) => {
  // Get all unique pages from all action types
  const allPages = useMemo(() => {
    const pageMap = new Map();

    // Add pages from all action types
    [...pages.view, ...pages.add, ...pages.edit, ...pages.delete].forEach(
      (page) => {
        if (!pageMap.has(page.id)) {
          pageMap.set(page.id, page);
        }
      },
    );

    return Array.from(pageMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [pages]);

  // Check if a page has permission for a specific action
  const hasPermission = (pageId, action) => {
    switch (action) {
      case "view":
        return viewPermissions.includes(pageId);
      case "add":
        return addPermissions.includes(pageId);
      case "edit":
        return editPermissions.includes(pageId);
      case "delete":
        return deletePermissions.includes(pageId);
      default:
        return false;
    }
  };

  // Check if all permissions are granted for a page
  const hasAllPermissions = (pageId) => {
    const availableActions = [];
    if (pages.view.some((p) => p.id === pageId)) availableActions.push("view");
    if (pages.add.some((p) => p.id === pageId)) availableActions.push("add");
    if (pages.edit.some((p) => p.id === pageId)) availableActions.push("edit");
    if (pages.delete.some((p) => p.id === pageId))
      availableActions.push("delete");

    return availableActions.every((action) => hasPermission(pageId, action));
  };

  // Get page name by ID
  const getPageName = (pageId) => {
    const page = allPages.find((p) => p.id === pageId);
    return page ? page.name : pageId;
  };

  // Toggle permission for a specific action
  const togglePermission = (pageId, action) => {
    const pageName = getPageName(pageId);

    const toggleSet = (setter, currentPermissions, actionName) => {
      const isGranting = !currentPermissions.includes(pageId);
      setter((prev) =>
        prev.includes(pageId)
          ? prev.filter((id) => id !== pageId)
          : [...prev, pageId],
      );

      // Show toast notification
      if (isGranting) {
        toast.success(`${actionName} permission granted for ${pageName}`);
      } else {
        toast.info(`${actionName} permission revoked for ${pageName}`);
      }
    };

    switch (action) {
      case "view":
        const wasViewGranted = viewPermissions.includes(pageId);
        toggleSet(setViewPermissions, viewPermissions, "View");

        // If view permission is being revoked, revoke all other permissions too
        if (wasViewGranted) {
          // View is being removed, so remove add/edit/delete as well
          const removedActions = [];
          if (addPermissions.includes(pageId)) {
            setAddPermissions((prev) => prev.filter((id) => id !== pageId));
            removedActions.push("Add");
          }
          if (editPermissions.includes(pageId)) {
            setEditPermissions((prev) => prev.filter((id) => id !== pageId));
            removedActions.push("Edit");
          }
          if (deletePermissions.includes(pageId)) {
            setDeletePermissions((prev) => prev.filter((id) => id !== pageId));
            removedActions.push("Delete");
          }

          if (removedActions.length > 0) {
            toast.warning(
              `${removedActions.join(", ")} permission(s) automatically revoked for ${pageName} (View permission is required)`,
            );
          }
        }
        break;
      case "add":
        // Check if view permission exists before granting add
        const isGrantingAdd = !addPermissions.includes(pageId);
        if (isGrantingAdd && !viewPermissions.includes(pageId)) {
          toast.error(
            `View permission is required before granting Add permission for ${pageName}`,
          );
          return;
        }
        toggleSet(setAddPermissions, addPermissions, "Add");
        break;
      case "edit":
        // Check if view permission exists before granting edit
        const isGrantingEdit = !editPermissions.includes(pageId);
        if (isGrantingEdit && !viewPermissions.includes(pageId)) {
          toast.error(
            `View permission is required before granting Edit permission for ${pageName}`,
          );
          return;
        }
        toggleSet(setEditPermissions, editPermissions, "Edit");
        break;
      case "delete":
        // Check if view permission exists before granting delete
        const isGrantingDelete = !deletePermissions.includes(pageId);
        if (isGrantingDelete && !viewPermissions.includes(pageId)) {
          toast.error(
            `View permission is required before granting Delete permission for ${pageName}`,
          );
          return;
        }
        toggleSet(setDeletePermissions, deletePermissions, "Delete");
        break;
      case "all":
        const availableActions = [];
        if (pages.view.some((p) => p.id === pageId))
          availableActions.push("view");
        if (pages.add.some((p) => p.id === pageId))
          availableActions.push("add");
        if (pages.edit.some((p) => p.id === pageId))
          availableActions.push("edit");
        if (pages.delete.some((p) => p.id === pageId))
          availableActions.push("delete");

        const allGranted = hasAllPermissions(pageId);

        // If all granted, revoke all; otherwise grant all
        if (allGranted) {
          // Remove from all permission sets
          setViewPermissions((prev) => prev.filter((id) => id !== pageId));
          setAddPermissions((prev) => prev.filter((id) => id !== pageId));
          setEditPermissions((prev) => prev.filter((id) => id !== pageId));
          setDeletePermissions((prev) => prev.filter((id) => id !== pageId));
          toast.info(`All permissions revoked for ${pageName}`);
        } else {
          // Ensure view is granted first
          if (
            availableActions.includes("view") &&
            !viewPermissions.includes(pageId)
          ) {
            setViewPermissions((prev) => [...prev, pageId]);
          }

          // Add to all available permission sets
          if (
            availableActions.includes("add") &&
            !addPermissions.includes(pageId)
          ) {
            setAddPermissions((prev) => [...prev, pageId]);
          }
          if (
            availableActions.includes("edit") &&
            !editPermissions.includes(pageId)
          ) {
            setEditPermissions((prev) => [...prev, pageId]);
          }
          if (
            availableActions.includes("delete") &&
            !deletePermissions.includes(pageId)
          ) {
            setDeletePermissions((prev) => [...prev, pageId]);
          }
          toast.success(`All permissions granted for ${pageName}`);
        }
        break;
    }
  };

  // Check if an action is available for a page
  const isActionAvailable = (pageId, action) => {
    switch (action) {
      case "view":
        return pages.view.some((p) => p.id === pageId);
      case "add":
        return pages.add.some((p) => p.id === pageId);
      case "edit":
        return pages.edit.some((p) => p.id === pageId);
      case "delete":
        return pages.delete.some((p) => p.id === pageId);
      case "all":
        return true; // Always show "All" column
      default:
        return false;
    }
  };

  const actions = [
    { id: "view", label: "View" },
    { id: "add", label: "Add" },
    { id: "edit", label: "Edit" },
    { id: "delete", label: "Delete" },
    { id: "all", label: "All" },
  ];

  return (
    <div className="w-full rounded-xl  p-3 shadow-lg  sm:p-4 md:p-6">
      <h2 className="mb-4 text-lg font-bold sm:mb-5 sm:text-xl md:mb-6">
        Page Permissions
      </h2>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full align-middle">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                <th
                  className="sticky left-0 bg-white z-20 w-[150px] min-w-[150px] px-3 pr-2 py-3 text-left font-semibold shadow-[4px_0_6px_-2px_rgba(0,0,0,0.1)] dark:bg-gray-900 dark:text-gray-300 dark:shadow-[4px_0_6px_-2px_rgba(0,0,0,0.3)] sm:w-[180px] sm:min-w-[180px] sm:px-4 sm:pr-2 sm:py-4 md:w-[220px] md:min-w-[220px] md:px-6 md:pr-3 md:py-5"
                >
                  <span className="text-xs font-semibold sm:text-sm md:text-base">
                    Page Name
                  </span>
                </th>
                {actions.map((action, actionIndex) => (
                  <th
                    key={action.id}
                    className={`w-[80px] min-w-[80px] py-3 text-center font-semibold dark:text-gray-300 sm:w-[80px] sm:min-w-[80px] sm:py-4 md:w-[140px] md:min-w-[140px] md:py-5 ${
                      actionIndex === 0
                        ? "pl-2 pr-2 sm:pl-2 sm:pr-3 md:pl-3 md:pr-4"
                        : "px-2 sm:px-3 md:px-4"
                    }`}
                  >
                    <div className="flex items-center justify-center">
                      <span
                      >
                        {action.label}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allPages.map((page, index) => {
                return (
                  <tr
                    key={page.id}
                    className="border-b  border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                  >
                    <td
                      className={`sticky left-0 z-10 w-[150px] min-w-[150px] bg-white px-3 pr-2 py-3 font-medium shadow-[4px_0_6px_-2px_rgba(0,0,0,0.1)] dark:bg-gray-900 dark:text-gray-200 dark:shadow-[4px_0_6px_-2px_rgba(0,0,0,0.3)] sm:w-[180px] sm:min-w-[180px] sm:px-4 sm:pr-2 sm:py-4 md:w-[220px] md:min-w-[220px] md:px-6 md:pr-3 md:py-5`}
                    >
                      <span className="text-xs sm:text-sm md:text-base">
                        {page.name}
                      </span>
                    </td>
                    {actions.map((action, actionIndex) => {
                      const isAvailable = isActionAvailable(page.id, action.id);
                      const isChecked =
                        action.id === "all"
                          ? hasAllPermissions(page.id)
                          : hasPermission(page.id, action.id);

                      return (
                        <td
                          key={action.id}
                          className={`w-[80px] min-w-[80px] py-3 text-center sm:w-[80px] sm:min-w-[80px] sm:py-4 md:w-[140px] md:min-w-[140px] md:py-5 ${
                            actionIndex === 0
                              ? "pl-2 pr-2 sm:pl-2 sm:pr-3 md:pl-3 md:pr-4"
                              : "px-2 sm:px-3 md:px-4"
                          }`}
                        >
                          {isAvailable ? (
                            <div className="flex items-center justify-center">
                              <Switch
                                checked={isChecked}
                                onCheckedChange={() =>
                                  togglePermission(page.id, action.id)
                                }
                                className={
                                  isChecked ? "bg-green-600" : "bg-gray-500"
                                }
                              />
                            </div>
                          ) : (
                            <span className=" dark:">
                              -
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {onReset && onGrantAccess && (
        <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-6 dark:border-gray-700 sm:flex-row sm:justify-end sm:gap-4">
          <Button
            onClick={onReset}
            variant="outline"
            className="w-full sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button
            onClick={onGrantAccess}
            className="w-full bg-green-600 text-white hover:bg-green-700 sm:w-auto"
          >
            <CheckCircle className="h-4 w-4" />
            Grant Access
          </Button>
        </div>
      )}
    </div>
  );
};

export default PermissionsTable;
