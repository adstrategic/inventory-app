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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Search,
  Plus,
  DollarSign,
  TrendingUp,
  Package,
  Settings,
  Edit,
  Trash2,
} from "lucide-react";

interface CostType {
  id: string;
  name: string;
  code: string;
  description: string;
  category: "direct" | "indirect" | "overhead" | "variable" | "fixed";
  isActive: boolean;
  defaultRate?: number;
  unit: string;
  accountCode: string;
  usageCount: number;
  createdAt: string;
}

const mockCostTypes: CostType[] = [
  {
    id: "1",
    name: "Material Cost",
    code: "MAT",
    description: "Raw materials and components",
    category: "direct",
    isActive: true,
    defaultRate: 0,
    unit: "per unit",
    accountCode: "5000",
    usageCount: 45,
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    name: "Labor Cost",
    code: "LAB",
    description: "Direct labor costs",
    category: "direct",
    isActive: true,
    defaultRate: 25.0,
    unit: "per hour",
    accountCode: "5100",
    usageCount: 38,
    createdAt: "2024-01-01",
  },
  {
    id: "3",
    name: "Shipping Cost",
    code: "SHIP",
    description: "Transportation and delivery costs",
    category: "variable",
    isActive: true,
    defaultRate: 15.0,
    unit: "per shipment",
    accountCode: "5200",
    usageCount: 22,
    createdAt: "2024-01-01",
  },
  {
    id: "4",
    name: "Facility Rent",
    code: "RENT",
    description: "Monthly facility rental costs",
    category: "fixed",
    isActive: true,
    defaultRate: 5000.0,
    unit: "per month",
    accountCode: "6000",
    usageCount: 12,
    createdAt: "2024-01-01",
  },
];

export function CostsTypeContent() {
  const [costTypes, setCostTypes] = useState<CostType[]>(mockCostTypes);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<CostType | null>(null);

  const filteredTypes = costTypes.filter((type) => {
    const matchesSearch =
      type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || type.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryBadge = (category: string) => {
    const variants = {
      direct: "default",
      indirect: "secondary",
      overhead: "outline",
      variable: "destructive",
      fixed: "outline",
    } as const;
    return variants[category as keyof typeof variants] || "outline";
  };

  const totalTypes = costTypes.length;
  const activeTypes = costTypes.filter((type) => type.isActive).length;
  const directCosts = costTypes.filter(
    (type) => type.category === "direct"
  ).length;
  const totalUsage = costTypes.reduce((sum, type) => sum + type.usageCount, 0);

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cost Types</h1>
          <p className="text-muted-foreground">
            Configure and manage cost type categories and rates
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Cost Type
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingType ? "Edit Cost Type" : "Create Cost Type"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Cost type name"
                    defaultValue={editingType?.name}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    placeholder="CT"
                    defaultValue={editingType?.code}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select defaultValue={editingType?.category}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direct">Direct Cost</SelectItem>
                    <SelectItem value="indirect">Indirect Cost</SelectItem>
                    <SelectItem value="overhead">Overhead</SelectItem>
                    <SelectItem value="variable">Variable Cost</SelectItem>
                    <SelectItem value="fixed">Fixed Cost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe this cost type..."
                  defaultValue={editingType?.description}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="default-rate">Default Rate</Label>
                  <Input
                    id="default-rate"
                    type="number"
                    placeholder="0.00"
                    defaultValue={editingType?.defaultRate}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select defaultValue={editingType?.unit}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="per unit">Per Unit</SelectItem>
                      <SelectItem value="per hour">Per Hour</SelectItem>
                      <SelectItem value="per day">Per Day</SelectItem>
                      <SelectItem value="per month">Per Month</SelectItem>
                      <SelectItem value="per shipment">Per Shipment</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="account-code">Account Code</Label>
                <Input
                  id="account-code"
                  placeholder="Account code"
                  defaultValue={editingType?.accountCode}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  defaultChecked={editingType?.isActive ?? true}
                />
                <Label htmlFor="is-active">Active</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreateDialogOpen(false);
                  setEditingType(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setIsCreateDialogOpen(false);
                  setEditingType(null);
                }}
              >
                {editingType ? "Update" : "Create"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Cost Types
            </CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTypes}</div>
            <p className="text-xs text-muted-foreground">Configured types</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Types</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeTypes}
            </div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Direct Costs</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {directCosts}
            </div>
            <p className="text-xs text-muted-foreground">Direct cost types</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
            <Package className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {totalUsage}
            </div>
            <p className="text-xs text-muted-foreground">Times used</p>
          </CardContent>
        </Card>
      </div>

      {/* Cost Types Management */}
      <Card>
        <CardHeader>
          <CardTitle>Cost Type Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cost types..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="direct">Direct Cost</SelectItem>
                <SelectItem value="indirect">Indirect Cost</SelectItem>
                <SelectItem value="overhead">Overhead</SelectItem>
                <SelectItem value="variable">Variable Cost</SelectItem>
                <SelectItem value="fixed">Fixed Cost</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Cost Types Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Default Rate</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTypes.map((type) => (
                  <TableRow key={type.id}>
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{type.code}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getCategoryBadge(type.category)}>
                        {type.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {type.description}
                    </TableCell>
                    <TableCell>
                      {type.defaultRate ? `$${type.defaultRate}` : "Variable"}
                    </TableCell>
                    <TableCell>{type.unit}</TableCell>
                    <TableCell>{type.usageCount}</TableCell>
                    <TableCell>
                      <Badge variant={type.isActive ? "default" : "secondary"}>
                        {type.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingType(type);
                            setIsCreateDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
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
