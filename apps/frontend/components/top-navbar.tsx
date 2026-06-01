"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { SearchPages } from "./search-pages";
import { usePeriodo } from "@/lib/context/periodo-context";

interface TopNavbarProps {
  pageTitle: string;
}

export function TopNavbar({ pageTitle }: TopNavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const pathname = usePathname();

  // Period badge — reads from context set by PeriodoProvider in the protected layout
  const { label: periodoLabel, loading: periodoLoading } = usePeriodo();

  return (
    <header className="flex h-16 items-center justify-between border-b px-4 bg-white">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <span className="text-lg font-medium">{pageTitle}</span>
      </div>

      <div className="flex items-center gap-3">
        {/* Active period badge */}
        {!periodoLoading && periodoLabel && (
          <div className="flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
            <CalendarDays size={13} />
            <span>{periodoLabel}</span>
          </div>
        )}

        <SearchPages />
      </div>
    </header>
  );
}
