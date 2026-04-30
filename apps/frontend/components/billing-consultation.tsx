"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import {
  Search,
  FileText,
  DollarSign,
  TrendingUp,
  Calendar,
  Download,
  Filter,
  Eye,
  BarChart3,
} from "lucide-react";

interface BillingRecord {
  id: string;
  invoiceNumber: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  tax: number;
  total: number;
  status: "paid" | "pending" | "overdue" | "cancelled";
  paymentMethod: string;
  paymentDate?: string;
  currency: string;
  notes: string;
}

const mockBillingRecords: BillingRecord[] = [
  {
    id: "1",
    invoiceNumber: "INV-2024-001",
    clientName: "ABC Corporation",
    issueDate: "2024-01-15",
    dueDate: "2024-02-15",
    amount: 15000,
    tax: 1500,
    total: 16500,
    status: "paid",
    paymentMethod: "Bank Transfer",
    paymentDate: "2024-02-10",
    currency: "USD",
    notes: "Regular monthly service",
  },
  {
    id: "2",
    invoiceNumber: "INV-2024-002",
    clientName: "XYZ Industries",
    issueDate: "2024-01-20",
    dueDate: "2024-02-20",
    amount: 8500,
    tax: 850,
    total: 9350,
    status: "pending",
    paymentMethod: "Credit Card",
    currency: "USD",
    notes: "Project milestone payment",
  },
  {
    id: "3",
    invoiceNumber: "INV-2024-003",
    clientName: "Tech Solutions Ltd",
    issueDate: "2024-01-10",
    dueDate: "2024-01-25",
    amount: 12000,
    tax: 1200,
    total: 13200,
    status: "overdue",
    paymentMethod: "Bank Transfer",
    currency: "USD",
    notes: "Consulting services",
  },
  {
    id: "4",
    invoiceNumber: "INV-2024-004",
    clientName: "Global Enterprises",
    issueDate: "2024-01-25",
    dueDate: "2024-02-25",
    amount: 25000,
    tax: 2500,
    total: 27500,
    status: "pending",
    paymentMethod: "Check",
    currency: "USD",
    notes: "Annual contract payment",
  },
];

export function BillingConsultationContent() {
  const [billingRecords, setBillingRecords] =
    useState<BillingRecord[]>(mockBillingRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");

  const filteredRecords = billingRecords.filter((record) => {
    const matchesSearch =
      record.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || record.status === statusFilter;
    const matchesClient =
      clientFilter === "all" || record.clientName === clientFilter;
    const matchesPaymentMethod =
      paymentMethodFilter === "all" ||
      record.paymentMethod === paymentMethodFilter;
    return (
      matchesSearch && matchesStatus && matchesClient && matchesPaymentMethod
    );
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "default",
      pending: "secondary",
      overdue: "destructive",
      cancelled: "outline",
    } as const;
    return variants[status as keyof typeof variants] || "outline";
  };

  const totalInvoices = billingRecords.length;
  const totalAmount = billingRecords.reduce(
    (sum, record) => sum + record.total,
    0
  );
  const paidAmount = billingRecords
    .filter((record) => record.status === "paid")
    .reduce((sum, record) => sum + record.total, 0);
  const pendingAmount = billingRecords
    .filter((record) => record.status === "pending")
    .reduce((sum, record) => sum + record.total, 0);
  const overdueAmount = billingRecords
    .filter((record) => record.status === "overdue")
    .reduce((sum, record) => sum + record.total, 0);

  const uniqueClients = [
    ...new Set(billingRecords.map((record) => record.clientName)),
  ];
  const uniquePaymentMethods = [
    ...new Set(billingRecords.map((record) => record.paymentMethod)),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Billing Consultation
          </h1>
          <p className="text-muted-foreground">
            Comprehensive billing records and payment analytics
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <BarChart3 className="mr-2 h-4 w-4" />
            Analytics
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Invoices
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInvoices}</div>
            <p className="text-xs text-muted-foreground">All time invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total billed amount</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${paidAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Collected payments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <Calendar className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${(pendingAmount + overdueAmount).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Pending + Overdue</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Billing Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by invoice, client, or notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={clientFilter} onValueChange={setClientFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                {uniqueClients.map((client) => (
                  <SelectItem key={client} value={client}>
                    {client}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={paymentMethodFilter}
              onValueChange={setPaymentMethodFilter}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                {uniquePaymentMethods.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Range Picker */}
          <div className="mb-6">
            <DatePickerWithRange />
          </div>

          {/* Billing Records Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Tax</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {record.invoiceNumber}
                    </TableCell>
                    <TableCell>{record.clientName}</TableCell>
                    <TableCell>{record.issueDate}</TableCell>
                    <TableCell>{record.dueDate}</TableCell>
                    <TableCell>${record.amount.toLocaleString()}</TableCell>
                    <TableCell>${record.tax.toLocaleString()}</TableCell>
                    <TableCell className="font-medium">
                      ${record.total.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(record.status)}>
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.paymentMethod}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
