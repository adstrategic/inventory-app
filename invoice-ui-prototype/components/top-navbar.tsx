"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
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

interface TopNavbarProps {
  pageTitle: string;
}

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
  { title: "Sales", href: "/ventas", category: "Pages" },
  {
    title: "Account and settings",
    href: "/account-settings",
    category: "Settings",
  },
  { title: "New invoice", href: "/create-invoice", category: "Actions" },
  { title: "New client", href: "#", category: "Actions" },
  { title: "New supplier", href: "#", category: "Actions" },
  { title: "New product", href: "#", category: "Actions" },
  { title: "New sale", href: "/ventas", category: "Actions" },
  { title: "Reports", href: "/reports", category: "Reports" },
  { title: "Balance sheet", href: "#", category: "Reports" },
  { title: "Profit and loss", href: "#", category: "Reports" },
  { title: "Cash flow", href: "#", category: "Reports" },
];

export function TopNavbar({ pageTitle }: TopNavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const pathname = usePathname();

  const filteredOptions = searchOptions.filter((option) =>
    option.title.toLowerCase().includes(searchValue.toLowerCase())
  );

  const groupedOptions = filteredOptions.reduce((acc, option) => {
    if (!acc[option.category]) {
      acc[option.category] = [];
    }
    acc[option.category].push(option);
    return acc;
  }, {} as Record<string, typeof searchOptions>);

  return (
    <header className="flex h-16 items-center justify-between border-b px-4 bg-white">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <span className="text-lg font-medium">{pageTitle}</span>
      </div>

      <div className="flex items-center gap-4">
        <Popover open={searchOpen} onOpenChange={setSearchOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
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

        <Link
          href="/account-settings"
          onClick={() => {
            if (typeof window !== "undefined") {
              sessionStorage.setItem("prevPath", pathname);
            }
          }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-800 text-white cursor-pointer">
            <span className="text-xs font-bold">C</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
