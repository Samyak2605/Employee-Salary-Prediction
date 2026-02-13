"use client";

import Image from "next/image";
import * as React from "react";

import { NavMain } from "@/components/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { navItems, type IconName } from "@/config/nav";
import Link from "next/link";

type NavItem = {
  title: string;
  url: string;
  iconName: IconName;
};

export function AppSidebar({
  items,
  ...props
}: React.ComponentProps<typeof Sidebar> & { items: NavItem[] }) {
  const { isMobile, setOpenMobile } = useSidebar();

  const handleLogoClick = () => {
    // Close sidebar on mobile/medium screens when logo is clicked
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar collapsible="offcanvas" {...props} className="border-r">
      <SidebarHeader>
        <SidebarMenu className="h-30">
          <SidebarMenuItem className="h-30">
            <SidebarMenuButton
              asChild
              className="h-30 data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link
                href="/dashboard"
                onClick={handleLogoClick}
                className={`flex h-auto w-full flex-col items-center
                  justify-center pb-2 hover:bg-transparent
                  active:bg-transparent`}
              >
                <Image
                  priority
                  width={120}
                  height={120}
                  className="h-auto object-contain mix-blend-multiply"
                  alt="Farm Lokal Logo"
                  src="/logo.png"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="border-t-2 border-green-700">
        <NavMain items={items} />
      </SidebarContent>
    </Sidebar>
  );
}
