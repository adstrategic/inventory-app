"use client";

import Link from "next/link";
import { useRole } from "@/hooks/useRole";
import {
  Home,
  Wallet,
  ShoppingCart,
  Store,
  LucideHandCoins,
  Calculator,
  Lock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SettingsModal } from "@/components/settings-modal";
import { SearchPages } from "./search-pages";
import type { Role } from "@/lib/config/role-permissions";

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
  const {
    roles: userRoles,
    isLoading: sessionLoading,
    getPrimaryRole,
  } = useRole();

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

  const primaryRole = getPrimaryRole();
  const canSeeEverything = userRoles.includes("admin");
  const canSeeBillingOnly = userRoles.includes("warehouse_manager");

  const hasGroupAccess = (group: string) => {
    if (canSeeEverything) return true;
    if (canSeeBillingOnly) return group === "billing";
    return false;
  };

  const accessibleShortcuts = allAccess.filter((item) =>
    hasGroupAccess(item.group),
  );
  const unavailableShortcuts = allAccess.filter(
    (item) => !hasGroupAccess(item.group),
  );
  const roleLabel: Record<Role, string> = {
    admin: "Admin",
    warehouse_manager: "Warehouse Manager",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-slate-100 to-emerald-100">
      {/* Header con funcionalidades */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex w-20 items-center justify-center">
            <img src="/logocimaognbg.png" alt="CIMA logo" />
          </div>
          <div className="font-semibold text-lg text-gray-800">
            CIMA PRODUCE INC.
          </div>
        </div>

        <div className="flex items-center gap-4" aria-label="Quick actions">
          <SearchPages />

          <SettingsModal />

          <Link href="/account-settings" aria-label="Go to account settings">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white cursor-pointer hover:bg-green-700 transition-colors">
              <span className="text-xs font-bold">C</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Contenido principal */}
      <main
        className="mx-auto max-w-7xl p-8"
        aria-labelledby="quick-access-title"
      >
        <div className="text-center mb-12">
          <h1
            id="quick-access-title"
            className="mb-4 text-5xl font-bold text-gray-800"
          >
            Quick Access
          </h1>
          <p className="text-xl text-gray-600">
            Select the section you want to access
          </p>
          <p className="mt-2 text-sm text-gray-500" aria-live="polite">
            Signed in as{" "}
            <span className="font-medium text-gray-700">
              {primaryRole ? roleLabel[primaryRole] : "No role assigned"}
            </span>
            . {accessibleShortcuts.length} of {allAccess.length} shortcut
            sections available.
          </p>
        </div>

        {sessionLoading ? (
          <div
            className="flex min-h-[400px] items-center justify-center"
            role="status"
            aria-live="polite"
          >
            <div className="text-gray-500">Loading access permissions...</div>
          </div>
        ) : accessibleShortcuts.length === 0 ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <p className="mb-2 text-xl text-gray-600">
                No accessible sections
              </p>
              <p className="text-gray-500">
                You don't have access to any sections. Please contact your
                administrator.
              </p>
            </div>
          </div>
        ) : (
          <>
            <section aria-label="Available sections">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {accessibleShortcuts.map((item) => (
                  <Link
                    key={item.group}
                    href={item.href}
                    className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                    aria-label={`Open ${item.title}`}
                  >
                    <Card className="group h-full cursor-pointer overflow-hidden border-2 transition-all duration-300 hover:scale-105 hover:border-green-500 hover:shadow-xl">
                      <CardContent className="p-0">
                        <div className="flex min-h-[200px] flex-col">
                          <div
                            className={`${item.color} h-3 w-full transition-all group-hover:h-4`}
                          />
                          <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
                            <div
                              className={`${item.color} rounded-full p-6 text-white shadow-lg transition-transform group-hover:scale-110`}
                            >
                              <item.icon
                                className="h-12 w-12"
                                aria-hidden="true"
                              />
                            </div>
                            <div>
                              <h2 className="mb-3 text-2xl font-bold transition-colors group-hover:text-green-600">
                                {item.title}
                              </h2>
                              <p className="text-base text-gray-500 transition-colors group-hover:text-gray-700">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            {unavailableShortcuts.length > 0 && (
              <section className="mt-10" aria-label="Unavailable sections">
                <h2 className="mb-4 text-lg font-semibold text-gray-700">
                  Unavailable for your role
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {unavailableShortcuts.map((item) => (
                    <Card key={`blocked-${item.group}`} className="opacity-70">
                      <CardContent className="flex items-start gap-3 p-4">
                        <Lock
                          className="mt-0.5 h-4 w-4 text-gray-500"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-medium text-gray-700">
                            {item.title}
                          </p>
                          <p className="text-sm text-gray-500">
                            Requires a different organization role.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
