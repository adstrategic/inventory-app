"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  Home,
  Wallet,
  ShoppingCart,
  Store,
  LucideHandCoins,
  Calculator,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SettingsModal } from "@/components/settings-modal";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SearchPages } from "./search-pages";
import { getAccessibleGroups, type Role } from "@/lib/config/role-permissions";

// const searchOptions = [
//   { title: "Quick Info", href: "/", category: "Pages" },
//   { title: "Receivables", href: "/cartera", category: "Pages" },
//   {
//     title: "Accounts Receivable",
//     href: "/accounts-receivable",
//     category: "Pages",
//   },
//   { title: "Billing", href: "/create-invoice", category: "Pages" },
//   { title: "Accounts Payable", href: "/accounts-payable", category: "Pages" },
//   { title: "Users / Admins", href: "/user-administration", category: "Pages" },
//   { title: "Inventory", href: "/inventory", category: "Pages" },
//   { title: "Liquidations", href: "/liquidations", category: "Pages" },
//   {
//     title: "Account and settings",
//     href: "/account-settings",
//     category: "Settings",
//   },
//   { title: "New invoice", href: "/create-invoice", category: "Actions" },
//   { title: "New client", href: "#", category: "Actions" },
//   { title: "New supplier", href: "#", category: "Actions" },
//   { title: "New product", href: "#", category: "Actions" },
// ];

export function ShortcutsContent() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // const filteredOptions = searchOptions.filter((option) =>
  //   option.title.toLowerCase().includes(searchValue.toLowerCase())
  // );

  // const groupedOptions = filteredOptions.reduce((acc, option) => {
  //   if (!acc[option.category]) acc[option.category] = [];
  //   acc[option.category].push(option);
  //   return acc;
  // }, {} as Record<string, typeof searchOptions>);

  const handleShortcutClick = (href: string, group: string) => {
    // Store the group to expand in localStorage
    router.push(href);
  };

  // All available shortcuts
  const allAccess = [
    {
      title: "General",
      icon: Home,
      href: "/quick-info",
      color: "bg-green-500",
      description: "Quick access to general information",
      group: "general",
    },
    {
      title: "Wallet",
      icon: Wallet,
      href: "/invoice-alerts",
      color: "bg-purple-500",
      description: "Manage suppliers, clients and finances",
      group: "wallet",
    },
    {
      title: "Orders",
      icon: ShoppingCart,
      href: "/accounts-payable",
      color: "bg-blue-500",
      description: "Handle accounts payable and orders",
      group: "orders",
    },
    {
      title: "Store",
      icon: Store,
      href: "/inventory",
      color: "bg-red-400",
      description: "Inventory and catalog management",
      group: "store",
    },
    {
      title: "Billing",
      icon: LucideHandCoins,
      href: "/dispatch-orders",
      color: "bg-yellow-500",
      description: "Billing consultation and notes",
      group: "billing",
    },
    {
      title: "Liquidations",
      icon: Calculator,
      href: "/liquidations",
      color: "bg-indigo-500",
      description: "Process and manage liquidations",
      group: "liquidations",
    },
  ];

  // Get user roles and determine accessible groups
  const userRoles = session?.user?.roles || [];
  let accessibleGroups: string[] = [];

  // Determine primary role (priority: admin > org_admin > warehouse_manager)
  let primaryRole: Role | null = null;
  if (userRoles.includes("admin")) {
    primaryRole = "admin";
  } else if (userRoles.includes("org_admin")) {
    primaryRole = "org_admin";
  } else if (userRoles.includes("warehouse_manager")) {
    primaryRole = "warehouse_manager";
  }

  // Get accessible groups based on role
  if (primaryRole) {
    accessibleGroups = getAccessibleGroups(primaryRole);
  }

  // Filter shortcuts based on accessible groups
  const access = allAccess.filter((item) =>
    accessibleGroups.includes(item.group)
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-slate-100 to-emerald-100">
      {/* Header con funcionalidades */}
      <header className="flex h-16 items-center justify-between border-b px-4 bg-white shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex w-20 items-center justify-center">
            <img src="/logocimaognbg.png" alt="Logo" />
          </div>
          <div className="font-semibold text-lg text-gray-800">
            CIMA PRODUCE INC.
          </div>
        </div>

        <div className="flex items-center gap-4">
          <SearchPages />

          <SettingsModal />

          <Link href="/account-settings">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white cursor-pointer hover:bg-green-700 transition-colors">
              <span className="text-xs font-bold">C</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="p-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Quick Access
          </h1>
          <p className="text-xl text-gray-600">
            Select the section you want to access
          </p>
        </div>

        {status === "loading" ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : access.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-xl text-gray-600 mb-2">
                No accessible sections
              </p>
              <p className="text-gray-500">
                You don't have access to any sections. Please contact your administrator.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {access.map((item, index) => (
            <div key={index} className="block">
              <div onClick={() => handleShortcutClick(item.href, item.group)}>
                <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-green-500 overflow-hidden group cursor-pointer transform hover:scale-105">
                  <CardContent className="p-0">
                    <div className="flex flex-col h-full min-h-[200px]">
                      <div
                        className={`${item.color} h-3 w-full group-hover:h-4 transition-all`}
                      ></div>
                      <div className="p-8 flex flex-col items-center justify-center text-center h-full gap-6">
                        <div
                          className={`${item.color} text-white p-6 rounded-full group-hover:scale-110 transition-transform shadow-lg`}
                        >
                          <item.icon className="h-12 w-12" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold mb-3 group-hover:text-green-600 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-gray-500 text-base group-hover:text-gray-700 transition-colors">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
