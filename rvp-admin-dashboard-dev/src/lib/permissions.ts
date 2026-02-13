import "server-only";
import { verifySession } from "@/data-access/admin";
import { getPageIdFromRoute } from "@/lib/route-mapping";
import type { IconName } from "@/config/nav";

/**
 * Check if user has permission to view a specific page
 */
export async function hasViewPermission(pageId: string): Promise<boolean> {
  try {
    const user = await verifySession();
    
    if (!user.permissions || !Array.isArray(user.permissions)) {
      return false;
    }
    
    const requiredPermission = `${pageId}_view`;
    return user.permissions.includes(requiredPermission);
  } catch (error) {
    console.error("Error checking view permission:", error);
    return false;
  }
}

/**
 * Check if user has permission for a specific action on a page
 */
export async function hasPermission(pageId: string, action: string): Promise<boolean> {
  try {
    const user = await verifySession();
    
    if (!user.permissions || !Array.isArray(user.permissions)) {
      return false;
    }
    
    const requiredPermission = `${pageId}_${action}`;
    return user.permissions.includes(requiredPermission);
  } catch (error) {
    console.error("Error checking permission:", error);
    return false;
  }
}

/**
 * Filter navigation items based on user permissions
 * Only shows items where user has 'view' permission
 * Returns items with iconName (string) instead of icon (component) for serialization
 */
export async function filterNavItemsByPermissions(
  navItems: Array<{ title: string; url: string; iconName: IconName }>
): Promise<Array<{ title: string; url: string; iconName: IconName }>> {
  const user = await verifySession();
  
  if (!user.permissions || !Array.isArray(user.permissions)) {
    // If user has no permissions, return empty array (no navigation items)
    return [];
  }
  
  const filteredItems: Array<{ title: string; url: string; iconName: IconName }> = [];
  
  for (const item of navItems) {
    const pageId = getPageIdFromRoute(item.url);
    
    // If no page ID mapping exists, hide the item (security by default)
    // This ensures new routes are protected unless explicitly mapped
    if (!pageId) {
      continue;
    }
    
    // Check if user has view permission for this page
    const requiredPermission = `${pageId}_view`;
    if (user.permissions.includes(requiredPermission)) {
      filteredItems.push(item);
    }
  }
  
  return filteredItems;
}

