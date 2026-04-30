"use client";

import Link from "next/link";
import {
  ChevronDown,
  Grid,
  HelpCircle,
  Menu,
  MoreVertical,
  Search,
  Settings,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function ReportsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Encabezado */}
      <header className="flex h-16 items-center justify-between border-b px-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="text-lg">
            CIMA
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon">
            <HelpCircle className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Grid className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
          <Link href="/account-settings">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white cursor-pointer">
              <span className="text-xs font-bold">C</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-medium mb-6">Reports</h1>

        {/* Barra de búsqueda */}
        <div className="flex justify-end mb-6">
          <div className="relative w-96">
            <Input placeholder="Search report by name" className="pr-10" />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Pestañas */}
        <Tabs defaultValue="standard" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger
              value="standard"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Standard
            </TabsTrigger>
            <TabsTrigger
              value="personalizados"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Custom Reports
            </TabsTrigger>
            <TabsTrigger
              value="administracion"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Administration Reports
            </TabsTrigger>
          </TabsList>

          {/* Lista de informes */}
          <div className="mt-6">
            {/* Sección de informes financieros */}
            <div className="border rounded-md mb-6">
              <div className="grid grid-cols-2 gap-0">
                <div className="border-r">
                  {/* Columna izquierda */}
                  <ReportItem title="Percentage of profit and loss of total income" />
                  <ReportItem title="Audit log" />
                  <ReportItem title="Balance sheet" isFavorite />
                  <ReportItem
                    title="Comparative summary of balance sheet"
                    isHighlighted
                  />
                  <ReportItem title="Year-to-date profit and loss comparison" />
                  <ReportItem title="Profit and loss comparison" />
                  <ReportItem title="Profit and loss detail" />
                  <ReportItem title="Balance details" />
                </div>
                <div>
                  {/* Columna derecha */}
                  <ReportItem title="Cash flow statement" />
                  <ReportItem title="Statement of changes in equity" />
                  <ReportItem title="Company overview" />
                  <ReportItem title="Profit and loss by customer" />
                  <ReportItem title="Profit and loss by month" />
                  <ReportItem title="Profit and loss" isFavorite />
                  <ReportItem title="Balance sheet summary" />
                  <ReportItem title="Quarterly profit and loss summary" />
                </div>
              </div>
            </div>

            {/* Sección Quién te debe */}
            <Collapsible defaultOpen className="border rounded-md">
              <CollapsibleTrigger className="flex w-full items-center p-4 hover:bg-gray-50">
                <ChevronDown className="h-5 w-5 mr-2 transform transition-transform duration-200" />
                <h2 className="text-lg font-medium">Who owes you</h2>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid grid-cols-2 gap-0">
                  <div className="border-r">
                    {/* Columna izquierda */}
                    <ReportItem title="Unbilled charges" />
                    <ReportItem title="Accounts receivable aging detail" />
                  </div>
                  <div>
                    {/* Columna derecha */}
                    <ReportItem title="Terms list" isNew />
                    <ReportItem title="Summary list" />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

function ReportItem({
  title,
  isFavorite = false,
  isHighlighted = false,
  isNew = false,
}: {
  title: string;
  isFavorite?: boolean;
  isHighlighted?: boolean;
  isNew?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between p-4 border-b hover:bg-gray-50 ${
        isHighlighted ? "bg-gray-50" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <span>{title}</span>
        {isNew && (
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded"></span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Star
            className={`h-5 w-5 ${
              isFavorite ? "fill-green-500 text-green-500" : "text-gray-300"
            }`}
          />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreVertical className="h-5 w-5 text-gray-400" />
        </Button>
      </div>
    </div>
  );
}
