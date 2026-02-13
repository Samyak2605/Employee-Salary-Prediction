/**
 * Route mapping for middleware (Edge Runtime compatible)
 * This file must NOT import any server-only modules
 */

/**
 * Maps route paths to page IDs for permission checking
 */
export const routeToPageId: Record<string, string> = {
  "/dashboard": "dashboard",
  "/customers": "customers",
  "/templates": "template",
  "/whatsapp-chat": "whatsapp-chat",
  "/banners": "banners",
  "/categories": "categories",
  "/suppliers": "suppliers",
  "/products": "products",
  "/inventory": "inventory",
  "/coupons": "coupons",
  "/orders": "orders",
  "/delivery-management": "delivery-management",
  "/delivery-locations": "delivery-locations",
  "/blogs": "blogs",
  "/user-access": "user-access",
  "/wallet": "wallet",
  "/payment-gateway": "payment-gateway",
  "/notifications": "push-notification",
  "/settings": "settings",
};

/**
 * Get page ID from route path (Edge Runtime compatible)
 */
export function getPageIdFromRoute(pathname: string): string | null {
  // Remove query params and hash
  const cleanPath = pathname.split("?")[0].split("#")[0];
  
  // Check exact match first
  if (routeToPageId[cleanPath]) {
    return routeToPageId[cleanPath];
  }
  
  // Check if path starts with any route (for nested routes)
  for (const [route, pageId] of Object.entries(routeToPageId)) {
    if (cleanPath.startsWith(route)) {
      return pageId;
    }
  }
  
  return null;
}

