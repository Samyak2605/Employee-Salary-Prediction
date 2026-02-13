"use client";

import Link from "next/link";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { iconMap, type IconName } from "@/config/nav";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    iconName: IconName;
  }[];
}) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleItemClick = () => {
    // Close sidebar on mobile/medium screens when an item is clicked
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu className="mt-2">
          {items.map((item) => {
            const isActive = pathname.startsWith(item.url);
            const Icon = iconMap[item.iconName];

            return (
              <SidebarMenuItem key={item.title}>
                <Link href={item.url} passHref onClick={handleItemClick}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    className={`transition-colors ${
                      isActive
                        ? "bg-green-300 text-black hover:bg-green-300"
                        : "hover:text-green-400"
                    }`}
                  >
                    {Icon && <Icon className="mr-2" />}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
