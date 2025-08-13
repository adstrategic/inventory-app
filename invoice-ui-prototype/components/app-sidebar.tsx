"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
  FileText,
  Grid,
  Package,
  UserCheck,
  Home,
  Wallet,
  ShoppingCart,
  Store,
  LucideHandCoins,
  ReceiptIcon,
  NotepadText,
  LucideWarehouse,
  Truck,
  Gauge,
  Forklift,
  NotebookPen,
  NotebookText,
  PackageOpen,
  Boxes,
  Earth,
  FileUser,
  BookUser,
  FileWarning,
  ChartNoAxesColumn,
  ChartNoAxesCombined,
  SwatchBook,
  TicketPercent,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

// Define the sidebar groups and their corresponding routes
const sidebarGroups = {
  general: ["/", "/quick-info"],
  wallet: ["/clients", "/sales", "/accounts-receivable"],
  orders: ["/accounts-payable", "/settlements"],
  store: [
    "/inventory",
    "/catalog",
    "/inventory-groups",
    "/measurement-types",
    "/movement-types",
    "/kardex",
    "/warehouses",
    "/suppliers",
  ],
  billing: [
    "/billingconsult",
    "/creditnote",
    "/debitnote",
    "/dispatch-orders",
    "/invoice",
  ],
  liquidations: [
    "/liquidations-stats",
    "/costs-type",
    "/cost-per-order",
    "/liquidations-content",
  ],
};

export function AppSidebar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(true);
  const [generalOpen, setGeneralOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [liquidationsStatsOpen, setLiquidationsStatsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Function to determine which group a route belongs to
  const getGroupForRoute = (route: string) => {
    for (const [group, routes] of Object.entries(sidebarGroups)) {
      if (routes.includes(route)) {
        return group;
      }
    }
    return null;
  };

  useEffect(() => {
    setIsLoaded(true);

    // Check if there's a group to expand from localStorage (from shortcuts)
    const expandedGroup = localStorage.getItem("expandedSidebarGroup");

    if (expandedGroup) {
      // Reset all groups to closed first
      setGeneralOpen(false);
      setWalletOpen(false);
      setOrdersOpen(false);
      setStoreOpen(false);
      setBillingOpen(false);
      setLiquidationsStatsOpen(false);

      // Open the specified group
      switch (expandedGroup) {
        case "general":
          setGeneralOpen(true);
          break;
        case "wallet":
          setWalletOpen(true);
          break;
        case "orders":
          setOrdersOpen(true);
          break;
        case "store":
          setStoreOpen(true);
          break;
        case "billing":
          setBillingOpen(true);
          break;
        case "liquidations":
          setLiquidationsStatsOpen(true);
          break;
      }

      // Clear the localStorage item
      localStorage.removeItem("expandedSidebarGroup");
    } else {
      // If no shortcut navigation, check current route and keep its group expanded
      const currentGroup = getGroupForRoute(pathname);
      if (currentGroup) {
        switch (currentGroup) {
          case "general":
            setGeneralOpen(true);
            break;
          case "wallet":
            setWalletOpen(true);
            break;
          case "orders":
            setOrdersOpen(true);
            break;
          case "store":
            setStoreOpen(true);
            break;
          case "billing":
            setBillingOpen(true);
            break;
          case "liquidations":
            setLiquidationsStatsOpen(true);
            break;
        }
      }
    }
  }, [pathname]);

  if (!isLoaded) return null;

  return (
    <div className="relative">
      <Sidebar
        className="border-r rounded-tr-3xl rounded-br-3xl shadow-2xl bg-gradient-to-b from-gray-900 to-black overflow-hidden"
        variant="sidebar"
      >
        <SidebarHeader className="flex flex-col gap-0 p-0">
          <div className="flex items-center gap-2 p-4">
            <div className="flex h-8 w-8 items-center justify-center text-white">
              <img src="/logocimablanco.png" alt="" />
            </div>
            <div className="text-white font-semibold">CIMA PRODUCE INC.</div>
          </div>
        </SidebarHeader>
        <SidebarContent className="p-0">
          <Collapsible
            open={menuOpen}
            onOpenChange={setMenuOpen}
            className="group/collapsible"
          >
            <SidebarGroup>
              <SidebarGroupLabel asChild className="px-4">
                <span>MENU</span>
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {/* General Section */}
                    <Collapsible
                      open={generalOpen}
                      onOpenChange={setGeneralOpen}
                    >
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <Home className="h-4 w-4 text-green-500" />
                            <span className="font-medium">General</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                generalOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link href="/" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Grid className="h-4 w-4" />
                                  <span>Shortcuts</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/quick-info" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <TrendingUp className="h-4 w-4" />
                                  <span>Quick Info</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>

                    {/* Wallet Section */}
                    <Collapsible open={walletOpen} onOpenChange={setWalletOpen}>
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <Wallet className="h-4 w-4 text-purple-400" />
                            <span className="font-medium">Wallet</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                walletOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link href="/invoice-alerts" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <FileWarning className="h-4 w-4" />
                                  <span>Invoice Alerts</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/sales" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <ShoppingBag className="h-4 w-4" />
                                  <span>Sales</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link
                                href="/accounts-receivable"
                                className="w-full"
                              >
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <FileText className="h-4 w-4" />
                                  <span>Accounts Receivable</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>

                    {/* Orders Section */}
                    <Collapsible open={ordersOpen} onOpenChange={setOrdersOpen}>
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <ShoppingCart className="h-4 w-4 text-blue-400" />
                            <span className="font-medium">Orders</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                ordersOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link href="/accounts-payable" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <CreditCard className="h-4 w-4" />
                                  <span>Accounts Payable</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>

                    {/* Store Section */}
                    <Collapsible open={storeOpen} onOpenChange={setStoreOpen}>
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <Store className="h-4 w-4 text-red-400" />
                            <span className="font-medium">Store</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                storeOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link href="/inventory" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Package className="h-4 w-4" />
                                  <span>Inventory</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/catalog" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <NotepadText className="h-4 w-4" />
                                  <span>Catalog</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/inventory-groups" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Boxes className="h-4 w-4" />
                                  <span>Inventory Groups</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                              <Link
                                href="/measurement-types"
                                className="w-full"
                              >
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Gauge className="h-4 w-4" />
                                  <span>Measurement types</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/movement-types" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Truck className="h-4 w-4" />
                                  <span>Movement types</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/kardex" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Forklift className="h-4 w-4" />
                                  <span>Kardex</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/warehouses" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <LucideWarehouse className="h-4 w-4" />
                                  <span>Warehouses</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/suppliers" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <FileUser className="h-4 w-4" />
                                  <span>Suppliers</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>

                    {/* billing Section */}
                    <Collapsible
                      open={billingOpen}
                      onOpenChange={setBillingOpen}
                    >
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <LucideHandCoins className="h-4 w-4 text-yellow-500" />
                            <span className="font-medium">Billing</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                billingOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link href="/billingconsult" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Package className="h-4 w-4" />
                                  <span>Billing Consultation</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/vendors" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Users className="h-4 w-4" />
                                  <span>Vendors</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/clients" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <BookUser className="h-4 w-4" />
                                  <span>Clients</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/geographic-zones" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Earth className="h-4 w-4" />
                                  <span>Geographic Zones</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/creditnote" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <NotebookPen className="h-4 w-4" />
                                  <span>Credit Note</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/debitnote" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <NotebookText className="h-4 w-4" />
                                  <span>Debit Note</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/dispatch-orders" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <PackageOpen className="h-4 w-4" />
                                  <span>Dispatch Orders</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/invoice" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <ReceiptIcon className="h-4 w-4" />
                                  <span>Invoices</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                    {/* liquidations-stats Section */}
                    <Collapsible
                      open={liquidationsStatsOpen}
                      onOpenChange={setLiquidationsStatsOpen}
                    >
                      <div>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                            <Calculator className="h-4 w-4 text-indigo-400" />
                            <span className="font-medium">Liquidations</span>
                            <ChevronDown
                              className={`ml-auto h-4 w-4 transition-transform ${
                                liquidationsStatsOpen ? "rotate-180" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            <SidebarMenuItem>
                              <Link
                                href="/liquidations-stats"
                                className="w-full"
                              >
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <ChartNoAxesCombined className="h-4 w-4" />
                                  <span>liquidation stats</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/costs-type" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <SwatchBook className="h-4 w-4" />
                                  <span>Costs Type</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link href="/cost-per-order" className="w-full">
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <TicketPercent className="h-4 w-4" />
                                  <span>Cost per Order</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                              <Link
                                href="/liquidations-content"
                                className="w-full"
                              >
                                <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                                  <Calculator className="h-4 w-4" />
                                  <span>Liquidation</span>
                                  <ChevronRight className="ml-auto h-4 w-4" />
                                </SidebarMenuButton>
                              </Link>
                            </SidebarMenuItem>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        </SidebarContent>
        <SidebarFooter className="mt-auto p-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton className="flex items-center gap-2  transition-colors">
                <Settings className="h-4 w-4" />
                <span className="text-xs">Powered By ADSTRATEGIC LLC</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </div>
  );
}
