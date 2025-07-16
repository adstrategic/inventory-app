"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { DashboardContent } from "@/components/dashboard-content";

export function DashboardShell() {
  return (
    <div className="flex h-screen w-full flex-col">
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <AppSidebar />
          {/* <DashboardContent /> */}
          <iframe
            className="w-11/12 h-11/12"
            src="https://lookerstudio.google.com/embed/reporting/5e2c55c4-da9a-43a3-b2e7-06c22311533c/page/XMWNF"
            frameBorder="0"
            style={{ border: 0 }}
            allowFullScreen
            sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          ></iframe>
        </div>
      </SidebarProvider>
    </div>
  );
}
