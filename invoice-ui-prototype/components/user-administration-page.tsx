"use client";

import Link from "next/link";
import {
  ChevronDown,
  Grid,
  HelpCircle,
  Menu,
  MoreVertical,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SettingsModal } from "@/components/settings-modal";

export function UserAdministrationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs py-1 px-4 text-right"></div>

      {/* Header */}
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
            <Plus className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <HelpCircle className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Grid className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Search className="h-5 w-5" />
          </Button>
          <SettingsModal />
          <Link href="/account-settings">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white cursor-pointer">
              <span className="text-xs font-bold">C</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-medium mb-6">User Administration</h1>

        {/* Tabs */}
        <Tabs defaultValue="usuarios" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger
              value="usuarios"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Users
            </TabsTrigger>
            <TabsTrigger
              value="contadores"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Accountants
            </TabsTrigger>
          </TabsList>

          {/* Search and Add User */}
          <div className="flex justify-between items-center mt-6 mb-4">
            <div className="w-72">
              <p className="text-sm text-gray-500 mb-1">Search...</p>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <Input className="pl-10" placeholder="Search..." />
              </div>
            </div>
            <Button className="bg-green-500 hover:bg-green-600">
              Add user
            </Button>
          </div>

          {/* Users Table */}
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-medium">
                    Name <ChevronDown className="inline h-4 w-4" />
                  </TableHead>
                  <TableHead className="font-medium">
                    Email <ChevronDown className="inline h-4 w-4" />
                  </TableHead>
                  <TableHead className="font-medium">
                    Role <ChevronDown className="inline h-4 w-4" />
                  </TableHead>
                  <TableHead className="font-medium">
                    Status <ChevronDown className="inline h-4 w-4" />
                  </TableHead>
                  <TableHead className="font-medium">
                    Billable <ChevronDown className="inline h-4 w-4" />
                  </TableHead>
                  <TableHead className="font-medium text-right">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Juan Pérez</TableCell>
                  <TableCell>juan.perez@example.com</TableCell>
                  <TableCell>Main administrator</TableCell>
                  <TableCell>Active</TableCell>
                  <TableCell>Yes</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        className="text-blue-500 h-auto p-0"
                      >
                        Edit
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
