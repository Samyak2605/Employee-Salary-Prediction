import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/providers/next-auth-provider";
import { Toaster } from "sonner";


export const metadata: Metadata = {
  title: "FarmLokal Admin Dashboard",
  description: "FarmLokal Admin Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={cn("antialiased", "font-sans")}>
        <SessionProvider>
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              {children}
            </div>
          </div>
          <Toaster richColors />
        </SessionProvider>
      </body>
    </html>
  );
}
