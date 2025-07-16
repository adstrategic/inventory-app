"use client";

import type React from "react";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopNavbar } from "@/components/top-navbar";
import { useSidebar } from "@/components/ui/sidebar";

interface LayoutWrapperProps {
  children: React.ReactNode;
  pageTitle: string;
}

function LayoutContent({ children, pageTitle }: LayoutWrapperProps) {
  const { open } = useSidebar();

  return (
    <div className="flex h-screen w-full relative">
      {/* Estela verde que aparece/desaparece con el sidebar */}
      <div
        className={`fixed -bottom-11 -left-11 z-50 pointer-events-none transition-all duration-300 ease-in-out ${
          open ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-full"
        }`}
      >
        <div className="w-52 h-52 bg-gradient-to-tr from-green-300 via-green-400/60 to-transparent rounded-full blur-2xl"></div>
      </div>

      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative z-10 bg-gradient-to-b from-gray-50 via-slate-100 to-green-200">
        <TopNavbar pageTitle={pageTitle} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export function LayoutWrapper({ children, pageTitle }: LayoutWrapperProps) {
  return (
    <div className="relative min-h-screen">
      <SidebarProvider>
        <LayoutContent pageTitle={pageTitle}>{children}</LayoutContent>
      </SidebarProvider>
    </div>
  );
}
