import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import TanstackQueryProviders from "@/providers/tanstack-query-provider";
import { filterNavItemsByPermissions } from "@/lib/permissions";
import { navItems } from "@/config/nav";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import "../globals.css";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check authentication - if not authenticated, show 404
  const session = await auth();
  if (!session || !session.user) {
    notFound();
  }

  // Filter navigation items based on user permissions
  const filteredNavItems = await filterNavItemsByPermissions(navItems);

  return (
    <TanstackQueryProviders>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" items={filteredNavItems} />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div
              className="@container/main flex flex-1 flex-col gap-2"
              style={{
                padding: "22px",
                margin: "0 auto",
                width: "100%",
                maxWidth: "2490px",
                boxSizing: "border-box",
              }}
            >
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TanstackQueryProviders>
  );
}
