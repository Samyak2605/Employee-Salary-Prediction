import {
  IconDashboard,
  IconUsers,
  IconPhoto,
  IconCategory,
  IconTruckDelivery,
  IconPackage,
  IconDiscount2,
  IconShoppingCart,
  IconMapPin,
  IconCreditCard,
  IconBell,
  IconSettings,
  IconBlocks,
  IconWallet,
  IconBoxSeam,
  IconMessageCircle,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { UserIcon } from "lucide-react";

// Icon mapping for client components
export const iconMap = {
  IconDashboard,
  IconUsers,
  IconPhoto,
  IconCategory,
  IconTruckDelivery,
  IconPackage,
  IconDiscount2,
  IconShoppingCart,
  IconMapPin,
  IconCreditCard,
  IconBell,
  IconSettings,
  IconBlocks,
  IconWallet,
  IconBoxSeam,
  IconMessageCircle,
  IconBrandWhatsapp,
  UserIcon,
} as const;

export type IconName = keyof typeof iconMap;

// Navigation items with icon identifiers (strings) instead of components
export const navItems = [
  { title: "Dashboard", url: "/dashboard", iconName: "IconDashboard" as IconName },
  { title: "Customers", url: "/customers", iconName: "IconUsers" as IconName },
  { title: "Templates", url: "/templates", iconName: "IconMessageCircle" as IconName },
  { title: "WhatsApp Chat", url: "/whatsapp-chat", iconName: "IconBrandWhatsapp" as IconName },
  { title: "Banners", url: "/banners", iconName: "IconPhoto" as IconName },
  { title: "Categories", url: "/categories", iconName: "IconCategory" as IconName },
  { title: "Suppliers", url: "/suppliers", iconName: "IconTruckDelivery" as IconName },
  { title: "Products", url: "/products", iconName: "IconPackage" as IconName },
  { title: "Inventory", url: "/inventory", iconName: "IconBoxSeam" as IconName },
  { title: "Coupons", url: "/coupons", iconName: "IconDiscount2" as IconName },
  { title: "Orders", url: "/orders", iconName: "IconShoppingCart" as IconName },
  { title: "Delivery Management", url: "/delivery-management", iconName: "IconTruckDelivery" as IconName },
  { title: "Delivery Locations", url: "/delivery-locations", iconName: "IconMapPin" as IconName },
  { title: "Blogs", url: "/blogs", iconName: "IconBlocks" as IconName },
  { title: "User Access", url: "/user-access", iconName: "UserIcon" as IconName },
  { title: "Wallet", url: "/wallet", iconName: "IconWallet" as IconName },
  {
    title: "List Payment Gateway",
    url: "/payment-gateway",
    iconName: "IconCreditCard" as IconName,
  },
  { title: "Push Notification", url: "/notifications", iconName: "IconBell" as IconName },
  { title: "Settings", url: "/settings", iconName: "IconSettings" as IconName },
];
