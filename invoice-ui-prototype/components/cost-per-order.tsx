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
  DollarSign,
  TrendingUp,
  TrendingDown,
  Package,
  Download,
  Eye,
  BarChart3,
  Calculator,
} from "lucide-react";

interface OrderCost {
  id: string;
  orderNumber: string;
  clientName: string;
  orderDate: string;
  totalRevenue: number;
  materialCost: number;
  laborCost: number;
  shippingCost: number;
  overheadCost: number;
  totalCost: number;
  grossProfit: number;
  profitMargin: number;
  status: "completed" | "in-progress" | "cancelled";
  productCount: number;
}

const mockOrderCosts: OrderCost[] = [
  {
    id: "1",
    orderNumber: "ORD-2024-001",
    clientName: "ABC Corporation",
    orderDate: "2024-01-15",
    totalRevenue: 16500,
    materialCost: 8000,
    laborCost: 3000,
    shippingCost: 500,
    overheadCost: 1200,
    totalCost: 12700,
    grossProfit: 3800,
    profitMargin: 23.03,
    status: "completed",
    productCount: 50,
  },
  {
    id: "2",
    orderNumber: "ORD-2024-002",
    clientName: "XYZ Industries",
    orderDate: "2024-01-20",
    totalRevenue: 9350,
    materialCost: 4500,
    laborCost: 2000,
    shippingCost: 300,
    overheadCost: 800,
    totalCost: 7600,
    grossProfit: 1750,
    profitMargin: 18.72,
    status: "completed",
    productCount: 25,
  },
  {
    id: "3",
    orderNumber: "ORD-2024-003",
    clientName: "Tech Solutions Ltd",
    orderDate: "2024-01-25",
    totalRevenue: 13200,
    materialCost: 6000,
    laborCost: 2500,
    shippingCost: 400,
    overheadCost: 1000,
    totalCost: 9900,
    grossProfit: 3300,
    profitMargin: 25.0,
    status: "in-progress",
    productCount: 35,
  },
  {
    id: "4",
    orderNumber: "ORD-2024-004",
    clientName: "Global Enterprises",
    orderDate: "2024-01-28",
    totalRevenue: 27500,
    materialCost: 15000,
    laborCost: 5000,
    shippingCost: 800,
    overheadCost: 2000,
    totalCost: 22800,
    grossProfit: 4700,
    profitMargin: 17.09,
    status: "completed",
    productCount: 100,
  },
];

export function CostPerOrderContent() {
  const [orderCosts, setOrderCosts] = useState<OrderCost[]>(mockOrderCosts);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");

  const filteredOrders = orderCosts.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const matchesClient =
      clientFilter === "all" || order.clientName === clientFilter;
    return matchesSearch && matchesStatus && matchesClient;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      "in-progress": "secondary",
      cancelled: "destructive",
    } as const;
    return variants[status as keyof typeof variants] || "outline";
  };

  const getProfitColor = (margin: number) => {
    if (margin >= 25) return "text-green-600";
    if (margin >= 15) return "text-yellow-600";
    return "text-red-600";
  };

  const totalOrders = orderCosts.length;
  const totalRevenue = orderCosts.reduce(
    (sum, order) => sum + order.totalRevenue,
    0
  );
  const totalCosts = orderCosts.reduce(
    (sum, order) => sum + order.totalCost,
    0
  );
  const totalProfit = orderCosts.reduce(
    (sum, order) => sum + order.grossProfit,
    0
  );
  const averageMargin =
    orderCosts.reduce((sum, order) => sum + order.profitMargin, 0) /
    orderCosts.length;

  const uniqueClients = [
    ...new Set(orderCosts.map((order) => order.clientName)),
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cost per Order</h1>
          <p className="text-muted-foreground">
            Detailed order cost analysis and profitability tracking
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
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">Analyzed orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Costs</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${totalCosts.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">All expenses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Margin</CardTitle>
            <Calculator className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${getProfitColor(averageMargin)}`}
            >
              {averageMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average profit margin
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cost Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Order Cost Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order number or client..."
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
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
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
          </div>

          {/* Date Range Picker */}
          <div className="mb-6">
            <DatePickerWithRange />
          </div>

          {/* Orders Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Labor</TableHead>
                  <TableHead>Shipping</TableHead>
                  <TableHead>Overhead</TableHead>
                  <TableHead>Total Cost</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Margin</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.clientName}</TableCell>
                    <TableCell>{order.orderDate}</TableCell>
                    <TableCell className="font-medium text-green-600">
                      ${order.totalRevenue.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      ${order.materialCost.toLocaleString()}
                    </TableCell>
                    <TableCell>${order.laborCost.toLocaleString()}</TableCell>
                    <TableCell>
                      ${order.shippingCost.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      ${order.overheadCost.toLocaleString()}
                    </TableCell>
                    <TableCell className="font-medium text-red-600">
                      ${order.totalCost.toLocaleString()}
                    </TableCell>
                    <TableCell
                      className={`font-medium ${getProfitColor(
                        order.profitMargin
                      )}`}
                    >
                      ${order.grossProfit.toLocaleString()}
                    </TableCell>
                    <TableCell
                      className={`font-medium ${getProfitColor(
                        order.profitMargin
                      )}`}
                    >
                      {order.profitMargin.toFixed(1)}%
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(order.status)}>
                        {order.status.replace("-", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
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
