"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Receipt,
  Package,
  ShoppingBag,
  Users,
  BarChart3,
  FileText,
  CreditCard,
  Calculator,
  UserCheck,
  Search,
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

const searchOptions = [
  { title: "Quick Info", href: "/", category: "Pages" },
  { title: "Receivables", href: "/cartera", category: "Pages" },
  {
    title: "Accounts Receivable",
    href: "/cuentas-por-cobrar",
    category: "Pages",
  },
  { title: "Billing", href: "/create-invoice", category: "Pages" },
  { title: "Accounts Payable", href: "/cuentas-por-pagar", category: "Pages" },
  { title: "Users / Admins", href: "/user-administration", category: "Pages" },
  { title: "Inventory", href: "/inventario", category: "Pages" },
  { title: "Settlements", href: "/liquidaciones", category: "Pages" },
  {
    title: "Account and settings",
    href: "/account-settings",
    category: "Settings",
  },
  { title: "New invoice", href: "/create-invoice", category: "Actions" },
  { title: "New client", href: "#", category: "Actions" },
  { title: "New supplier", href: "#", category: "Actions" },
  { title: "New product", href: "#", category: "Actions" },
];

export function AccesosDirectosContent() {
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const filteredOptions = searchOptions.filter((option) =>
    option.title.toLowerCase().includes(searchValue.toLowerCase())
  );

  const groupedOptions = filteredOptions.reduce((acc, option) => {
    if (!acc[option.category]) acc[option.category] = [];
    acc[option.category].push(option);
    return acc;
  }, {} as Record<string, typeof searchOptions>);

  const accesos = [
    {
      title: "Quick Info",
      icon: BarChart3,
      href: "/informacion-rapida",
      color: "bg-teal-500",
      description: "Executive dashboard",
    },
    {
      title: "Suppliers",
      icon: Users,
      href: "/proveedores",
      color: "bg-blue-500",
      description: "Supplier management",
    },
    {
      title: "Clients",
      icon: UserCheck,
      href: "/clientes",
      color: "bg-pink-500",
      description: "Client management",
    },
    {
      title: "Billing",
      icon: Receipt,
      href: "/facturacion",
      color: "bg-purple-500",
      description: "Create and manage invoices",
    },
    {
      title: "Accounts Receivable",
      icon: FileText,
      href: "/cuentas-por-cobrar",
      color: "bg-orange-500",
      description: "Manage accounts receivable",
    },
    {
      title: "Accounts Payable",
      icon: CreditCard,
      href: "/cuentas-por-pagar",
      color: "bg-red-500",
      description: "Manage accounts payable",
    },
    {
      title: "Settlements",
      icon: Calculator,
      href: "/liquidaciones",
      color: "bg-indigo-500",
      description: "Process settlements",
    },
    {
      title: "Sales",
      icon: ShoppingBag,
      href: "/ventas",
      color: "bg-yellow-500",
      description: "Sales recording and analysis",
    },
    {
      title: "Inventory",
      icon: Package,
      href: "/inventario",
      color: "bg-green-500",
      description: "Stock and product control",
    },
  ];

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
          <Popover open={searchOpen} onOpenChange={setSearchOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-gray-100">
                <Search className="h-5 w-5 text-gray-600" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <Command>
                <CommandInput
                  placeholder="Search pages, actions, reports..."
                  value={searchValue}
                  onValueChange={setSearchValue}
                />
                <CommandList>
                  <CommandEmpty>No results found.</CommandEmpty>
                  {Object.entries(groupedOptions).map(([category, options]) => (
                    <CommandGroup key={category} heading={category}>
                      {options.map((option) => (
                        <CommandItem key={option.href} asChild>
                          <Link
                            href={option.href}
                            className="w-full"
                            onClick={() => setSearchOpen(false)}
                          >
                            {option.title}
                          </Link>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {accesos.map((acceso, index) => (
            <div key={index} className="block">
              <Link href={acceso.href}>
                <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-green-500 overflow-hidden group cursor-pointer transform hover:scale-105">
                  <CardContent className="p-0">
                    <div className="flex flex-col h-full min-h-[200px]">
                      <div
                        className={`${acceso.color} h-3 w-full group-hover:h-4 transition-all`}
                      ></div>
                      <div className="p-8 flex flex-col items-center justify-center text-center h-full gap-6">
                        <div
                          className={`${acceso.color} text-white p-6 rounded-full group-hover:scale-110 transition-transform shadow-lg`}
                        >
                          <acceso.icon className="h-12 w-12" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold mb-3 group-hover:text-green-600 transition-colors">
                            {acceso.title}
                          </h3>
                          <p className="text-gray-500 text-base group-hover:text-gray-700 transition-colors">
                            {acceso.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
