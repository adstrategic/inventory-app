"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calculator,
  ChevronDown,
  ChevronRight,
  CreditCard,
  PenSquare,
  Receipt,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
  FileText,
  Grid,
  Package,
  UserCheck,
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

export function AppSidebar() {
  const [menuOpen, setMenuOpen] = useState(true);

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
                    <SidebarMenuItem>
                      <Link href="/accesos-directos" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <Grid className="h-4 w-4 text-green-400" />
                          <span className="font-medium">Shortcuts</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/informacion-rapida" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <TrendingUp className="h-4 w-4" />
                          <span>Quick Info</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/clientes" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <UserCheck className="h-4 w-4 text-purple-400" />
                          <span>Clients</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/proveedores" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <Users className="h-4 w-4 text-blue-400" />
                          <span>Suppliers</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/facturacion" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <Receipt className="h-4 w-4" />
                          <span>Billing</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/cuentas-por-cobrar" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <FileText className="h-4 w-4" />
                          <span>Accounts Receivable</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/cuentas-por-pagar" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <CreditCard className="h-4 w-4" />
                          <span>Accounts Payable</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    {/* Visual separation */}
                    <div className="h-4"></div>

                    <SidebarMenuItem>
                      <Link href="/liquidaciones" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <Calculator className="h-4 w-4" />
                          <span>Settlements</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/ventas" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <ShoppingBag className="h-4 w-4" />
                          <span>Sales</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <Link href="/inventario" className="w-full">
                        <SidebarMenuButton className="flex items-center gap-2 px-4 w-full hover:bg-white/10 transition-colors">
                          <Package className="h-4 w-4" />
                          <span>Inventory</span>
                          <ChevronRight className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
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
