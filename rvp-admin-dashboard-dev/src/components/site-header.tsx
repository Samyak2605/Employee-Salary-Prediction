"use client";

import { usePathname } from "next/navigation";
import { navItems, iconMap } from "@/config/nav";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { NavUser } from "@/components/nav-user";
import { MoonIcon, SunIcon } from "lucide-react";
import { useThemeToggle } from "@/hooks/use-theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const current = navItems.find((item) => item.url === pathname);
  const title = current?.title || "Documents";
  const Icon = current?.iconName ? iconMap[current.iconName] : undefined;
  const { theme, toggleTheme } = useThemeToggle();
  const isDark = theme === "dark";

  return (
    <header
      className="flex h-(--header-height) shrink-0 items-center gap-2 border-b
        transition-[width,height] ease-linear
        group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)"
    >
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <div className="flex items-center gap-2">
          {Icon && <Icon className="text-muted-foreground h-5 w-5" />}
          <h1 className="text-base font-medium">{title}</h1>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="hover:bg-muted rounded-md p-2 transition"
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
          >
            {isDark ? (
              <SunIcon className="size-5 text-yellow-500" />
            ) : (
              <MoonIcon className="size-5 text-gray-800" />
            )}
          </button>

          <NavUser />
        </div>
      </div>
    </header>
  );
}
