"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { SettingsModal } from "@/components/settings-modal";
import { SearchPages } from "./search-pages";

interface TopNavbarProps {
  pageTitle: string;
}

export function TopNavbar({ pageTitle }: TopNavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const pathname = usePathname();

  return (
    <header className="flex h-16 items-center justify-between border-b px-4 bg-white">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <span className="text-lg font-medium">{pageTitle}</span>
      </div>

      <div className="flex items-center gap-4">
        <SearchPages />

        {/* <SettingsModal />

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
        </Link> */}
      </div>
    </header>
  );
}
