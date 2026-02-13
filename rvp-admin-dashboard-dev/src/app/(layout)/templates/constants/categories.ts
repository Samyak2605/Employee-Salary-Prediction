import {
  IconTemplate,
  IconGift,
  IconShoppingCart,
  IconBell,
} from "@tabler/icons-react";
import type { Category } from "@/types/messages";

export const categories: Category[] = [
  { id: "all", name: "All Templates", icon: IconTemplate },
  { id: "MARKETING", name: "Marketing", icon: IconGift },
  { id: "UTILITY", name: "Utility", icon: IconShoppingCart },
  { id: "AUTHENTICATION", name: "Authentication", icon: IconBell },
];

