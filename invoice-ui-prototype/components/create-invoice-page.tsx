"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  HelpCircle,
  Info,
  Menu,
  Plus,
  Settings,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function CreateInvoicePage() {
  const [invoiceDate, setInvoiceDate] = useState("04/03/2024");
  const [dueDate, setDueDate] = useState("03/04/2024");
  const [invoiceNumber, setInvoiceNumber] = useState("1001");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-4">
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="icon" className="md:flex">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-base md:text-xl font-medium truncate">
            Invoice to clients No. 1001
          </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="outline" className="hidden md:flex gap-2">
            <span>Take a tour</span>
          </Button>
          <Button variant="ghost" size="icon" className="hidden md:flex">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="hidden md:flex">
            <HelpCircle className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b p-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <span>Take a tour</span>
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <HelpCircle className="h-5 w-5" />
          </Button>
        </div>
      )}

      <div className="flex flex-1 flex-col p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Content - Mobile: Full Width, Desktop: 2/3 Width */}
          <div className="md:col-span-2 space-y-6">
            {/* Client Information - Mobile: Stacked, Desktop: Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium">Client</label>
                  <Info className="h-4 w-4 ml-1 text-gray-400" />
                </div>
                <div className="relative">
                  <Select>
                    <SelectTrigger className="w-full bg-white">
                      <SelectValue placeholder="Select a client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">
                        <div className="flex items-center text-blue-500">
                          <Plus className="h-4 w-4 mr-2" />
                          <span>Add new</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium">
                    Client email address
                  </label>
                  <Info className="h-4 w-4 ml-1 text-gray-400" />
                </div>
                <div className="relative">
                  <Input
                    placeholder="Separate email addresses"
                    className="bg-white"
                  />
                </div>
                <div className="flex items-center mt-2">
                  <Checkbox id="cc" />
                  <label htmlFor="cc" className="text-xs ml-2">
                    Send later
                  </label>
                  <Info className="h-4 w-4 ml-1 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Invoice Details - Mobile: Stacked, Desktop: 3 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="sm:col-span-2 md:col-span-1">
                <label className="text-sm font-medium block mb-1">
                  Billing address
                </label>
                <Textarea className="h-24 bg-white" />
              </div>

              <div className="sm:col-span-2 md:col-span-1">
                <div className="flex items-center mb-1">
                  <label className="text-sm font-medium">Terms</label>
                  <Info className="h-4 w-4 ml-1 text-gray-400" />
                </div>
                <Select defaultValue="30">
                  <SelectTrigger className="w-full bg-white">
                    <SelectValue placeholder="Select terms" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days payment</SelectItem>
                    <SelectItem value="15">15 days payment</SelectItem>
                    <SelectItem value="7">7 days payment</SelectItem>
                  </SelectContent>
                </Select>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="text-sm font-medium block mb-1">
                      Invoice date
                    </label>
                    <Input
                      type="text"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-1">
                      Due date
                    </label>
                    <Input
                      type="text"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">
                  Invoice No.
                </label>
                <Input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="bg-white"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <div className="flex items-center mb-1">
                <label className="text-sm font-medium">Tags</label>
                <Info className="h-4 w-4 ml-1 text-gray-400" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <Input
                  placeholder="Start typing to add a tag"
                  className="bg-white flex-1"
                />
                <Button
                  variant="link"
                  className="text-blue-500 whitespace-nowrap px-0 sm:px-2"
                >
                  Manage tags
                </Button>
              </div>
            </div>

            {/* Line Items Table - Scrollable on mobile */}
            <div className="border rounded-md overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-12">#</TableHead>
                    <TableHead className="min-w-[150px]">
                      <div className="flex items-center">
                        PRODUCT/SERVICE
                        <Info className="h-4 w-4 ml-1 text-gray-400" />
                      </div>
                    </TableHead>
                    <TableHead className="min-w-[150px]">DESCRIPTION</TableHead>
                    <TableHead className="min-w-[80px]">QTY</TableHead>
                    <TableHead className="min-w-[80px]">RATE</TableHead>
                    <TableHead className="min-w-[100px] text-right">
                      AMOUNT
                    </TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[1, 2].map((row) => (
                    <TableRow key={row}>
                      <TableCell>{row}</TableCell>
                      <TableCell>
                        <Select>
                          <SelectTrigger className="border-0 p-0 h-auto shadow-none focus:ring-0">
                            <SelectValue placeholder="" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">
                              <div className="flex items-center text-blue-500">
                                <Plus className="h-4 w-4 mr-2" />
                                <span>Add new</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input className="border-0 p-0 h-auto shadow-none focus:ring-0" />
                      </TableCell>
                      <TableCell>
                        <Input className="border-0 p-0 h-auto shadow-none focus:ring-0" />
                      </TableCell>
                      <TableCell>
                        <Input className="border-0 p-0 h-auto shadow-none focus:ring-0" />
                      </TableCell>
                      <TableCell className="text-right"></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Trash2 className="h-4 w-4 text-gray-400" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Table Actions - Wrap on mobile */}
            <div className="flex overflow-scroll gap-2">
              <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                <span>Add lines</span>
              </Button>
              <Button variant="outline">Delete all lines</Button>
              <Button variant="outline">Add subtotal</Button>
            </div>

            {/* Invoice Message */}
            <div>
              <label className="text-sm font-medium block mb-1">
                Invoice message
              </label>
              <Textarea
                placeholder="This will appear on the invoice"
                className="h-24 bg-white"
              />
            </div>

            {/* Statement Message */}
            <div>
              <label className="text-sm font-medium block mb-1">
                Statement message
              </label>
              <Textarea
                placeholder="If you send statements to your clients, this will appear as the description for this invoice"
                className="h-24 bg-white"
              />
            </div>
          </div>

          {/* Right Column - Summary - Mobile: Full Width, Desktop: 1/3 Width */}
          <div className="order-first md:order-last mb-6 md:mb-0">
            <div className="bg-white p-4 border rounded-md">
              <div className="text-sm text-gray-500 mb-1">
                OUTSTANDING BALANCE
              </div>
              <div className="text-3xl font-bold">USD$0.00</div>

              <div className="mt-8 space-y-2">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span>USD$0.00</span>
                </div>
                <div className="flex justify-between">
                  <span>Outstanding balance</span>
                  <span>USD$0.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
