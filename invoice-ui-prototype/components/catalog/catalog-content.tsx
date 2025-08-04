"use client";

import { useState } from "react";
import {
  ChevronDown,
  Download,
  Filter,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

// Product interface
interface Product {
  id: number;
  name: string;
  origin: string;
  weight: number;
  code: string;
  description?: string;
  status: "Active" | "Inactive";
}

// Example data for products
const productos = [
  {
    id: 1,
    name: "Limón Tahití 110",
    origin: "COLOMBIA",
    weight: 110,
    code: "LT110",
    description: "Premium Tahiti lime, 110 grams average weight",
    status: "Active" as const,
  },
  {
    id: 2,
    name: "Limón Tahití 150",
    origin: "COLOMBIA",
    weight: 150,
    code: "LT150",
    description: "Premium Tahiti lime, 150 grams average weight",
    status: "Active" as const,
  },
  {
    id: 3,
    name: "Limón Tahití 175",
    origin: "COLOMBIA",
    weight: 175,
    code: "LT175",
    description: "Premium Tahiti lime, 175 grams average weight",
    status: "Active" as const,
  },
  {
    id: 4,
    name: "Limón Tahití 200",
    origin: "COLOMBIA",
    weight: 200,
    code: "LT200",
    description: "Premium Tahiti lime, 200 grams average weight",
    status: "Active" as const,
  },
  {
    id: 5,
    name: "Limón Tahití 230",
    origin: "COLOMBIA",
    weight: 230,
    code: "LT230",
    description: "Premium Tahiti lime, 230 grams average weight",
    status: "Inactive" as const,
  },
  {
    id: 6,
    name: "Plátanos",
    origin: "COLOMBIA",
    weight: 150,
    code: "PL001",
    description: "Fresh bananas, premium quality",
    status: "Active" as const,
  },
  {
    id: 7,
    name: "Mandarinas",
    origin: "USA",
    weight: 120,
    code: "MD001",
    description: "Sweet mandarins, California grown",
    status: "Active" as const,
  },
  {
    id: 8,
    name: "Naranjas",
    origin: "USA",
    weight: 180,
    code: "NR001",
    description: "Fresh oranges, Florida premium",
    status: "Active" as const,
  },
  {
    id: 9,
    name: "Cebollas",
    origin: "MEXICO",
    weight: 200,
    code: "CB001",
    description: "White onions, Mexican grown",
    status: "Active" as const,
  },
  {
    id: 10,
    name: "Zanahorias",
    origin: "USA",
    weight: 100,
    code: "ZN001",
    description: "Fresh carrots, organic certified",
    status: "Inactive" as const,
  },
];

export function CatalogoContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDialogCategoryOpen, setIsDialogCategoryOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("todos");
  const [originFilter, setOriginFilter] = useState("all");

  // Filter products by search, tab, and origin
  const filteredProductos = productos.filter((producto) => {
    const matchesSearch =
      producto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.origin.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesTab = true;
    if (selectedTab === "activos") {
      matchesTab = producto.status === "Active";
    } else if (selectedTab === "inactivos") {
      matchesTab = producto.status === "Inactive";
    }

    const matchesOrigin =
      originFilter === "all" || producto.origin === originFilter;

    return matchesSearch && matchesTab && matchesOrigin;
  });

  const getOriginBadgeColor = (origin: string) => {
    switch (origin) {
      case "COLOMBIA":
        return "bg-yellow-100 text-yellow-800";
      case "USA":
        return "bg-blue-100 text-blue-800";
      case "MEXICO":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Product Catalog</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product inventory and catalog
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Dialog
            key="new-category"
            open={isDialogCategoryOpen}
            onOpenChange={setIsDialogCategoryOpen}
          >
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                New Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
                <DialogDescription>
                  Complete the form to register a new category in the catalog.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Category Number</Label>
                    <Input id="nombre" placeholder="Category number" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Category description"
                    rows={3}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    // Logic to save the new category would go here
                    setIsDialogOpen(false);
                  }}
                >
                  Save category
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                New Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
                <DialogDescription>
                  Complete the form to register a new product in the catalog.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Product name</Label>
                    <Input id="nombre" placeholder="Product name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="origin">Region of origin</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select origin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="usa">USA</SelectItem>
                        <SelectItem value="colombia">COLOMBIA</SelectItem>
                        <SelectItem value="mexico">MEXICO</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (grams)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="Weight in grams"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="code">Product code</Label>
                    <Input id="code" placeholder="Product code" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Product description"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    // Logic to save the new product would go here
                    setIsDialogOpen(false);
                  }}
                >
                  Save Product
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="pl-8 w-[250px] md:w-[300px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1 bg-transparent"
                  >
                    <Filter className="h-3.5 w-3.5" />
                    <span>Origin</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setOriginFilter("all")}>
                    All Origins
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setOriginFilter("USA")}>
                    USA
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setOriginFilter("COLOMBIA")}>
                    COLOMBIA
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setOriginFilter("MEXICO")}>
                    MEXICO
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 bg-transparent"
              >
                <Download className="mr-2 h-3.5 w-3.5" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs
            defaultValue="todos"
            className="w-full"
            onValueChange={setSelectedTab}
          >
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="todos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
                <TabsTrigger
                  value="activos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Active
                </TabsTrigger>
                <TabsTrigger
                  value="inactivos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Inactive
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="todos" className="p-0">
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Origin</TableHead>
                      <TableHead>Weight (g)</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProductos.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-8 text-muted-foreground"
                        >
                          No products found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProductos.map((producto) => (
                        <TableRow key={producto.id}>
                          <TableCell className="font-medium">
                            {producto.name}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${getOriginBadgeColor(
                                producto.origin
                              )}`}
                            >
                              {producto.origin}
                            </span>
                          </TableCell>
                          <TableCell>{producto.weight}g</TableCell>
                          <TableCell className="font-mono text-sm">
                            {producto.code}
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {producto.description}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                producto.status === "Active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {producto.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Open menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>Edit</DropdownMenuItem>
                                <DropdownMenuItem>
                                  View details
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="activos" className="p-0">
              {/* Content is filtered automatically in the code */}
            </TabsContent>
            <TabsContent value="inactivos" className="p-0">
              {/* Content is filtered automatically in the code */}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
