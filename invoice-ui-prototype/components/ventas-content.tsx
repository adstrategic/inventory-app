"use client";

import { useState } from "react";
import {
  ChevronDown,
  Filter,
  MoreVertical,
  Plus,
  Search,
  X,
  ShoppingCart,
  Eye,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";

export function VentasContent() {
  const [selectedTab, setSelectedTab] = useState("todas");
  const [isNewVentaOpen, setIsNewVentaOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<any>(null);

  const [ventaData, setVentaData] = useState({
    cliente: "",
    productos: "",
    cantidad: "",
    precioUnitario: "",
    descuento: "",
    metodoPago: "",
    vendedor: "",
    notas: "",
  });

  const ventasData = [
    {
      id: 1,
      cliente: "Empresa ABC",
      documento: "VEN-001",
      fecha: "15/03/2024",
      productos: "Laptop Dell, Mouse",
      cantidad: 2,
      subtotal: "USD$924.00",
      descuento: "USD$0.00",
      impuestos: "USD$147.84",
      total: "USD$1,071.84",
      estado: "Completada",
      vendedor: "Juan Pérez",
      metodoPago: "Transferencia",
      detalles: [
        { producto: "Laptop Dell Inspiron", cantidad: 1, precio: "USD$899.00" },
        { producto: "Mouse Inalámbrico", cantidad: 1, precio: "USD$25.00" },
      ],
    },
    {
      id: 2,
      cliente: "Corporación XYZ",
      documento: "VEN-002",
      fecha: "18/03/2024",
      productos: "Consultoría IT",
      cantidad: 10,
      subtotal: "USD$1,500.00",
      descuento: "USD$150.00",
      impuestos: "USD$240.00",
      total: "USD$1,590.00",
      estado: "Pendiente",
      vendedor: "María García",
      metodoPago: "Pendiente",
      detalles: [
        { producto: "Consultoría IT", cantidad: 10, precio: "USD$150.00/hr" },
      ],
    },
  ];

  const handleNewVenta = () => {
    console.log("Nueva venta:", ventaData);
    setIsNewVentaOpen(false);
    // Reset form
    setVentaData({
      cliente: "",
      productos: "",
      cantidad: "",
      precioUnitario: "",
      descuento: "",
      metodoPago: "",
      vendedor: "",
      notas: "",
    });
  };

  const handleViewDetail = (venta: any) => {
    setSelectedVenta(venta);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium">Sales</h1>
        <Button
          className="bg-green-500 hover:bg-green-600"
          onClick={() => setIsNewVentaOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Sale
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              SALES THIS MONTH
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              --% vs previous month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">
              PENDING SALES
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">--</div>
            <div className="text-xs text-gray-500 mt-1">--</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">TOTAL TAXES</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">--</div>
            <div className="text-xs text-gray-500 mt-1">--% average</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">
              CUSTOMERS SERVED
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">--</div>
            <div className="text-xs text-gray-500 mt-1">This month</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="w-full"
      >
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger
            value="todas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            All
          </TabsTrigger>
          <TabsTrigger
            value="completadas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Completed
          </TabsTrigger>
          <TabsTrigger
            value="pendientes"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Pending
          </TabsTrigger>
          <TabsTrigger
            value="facturadas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Invoiced
          </TabsTrigger>
        </TabsList>

        {/* Filters and Search */}
        <div className="flex justify-between items-center mt-6 mb-4">
          <div className="flex gap-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                className="pl-10"
                placeholder="Search client or document..."
              />
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">All statuses</SelectItem>
                <SelectItem value="completada">Completed</SelectItem>
                <SelectItem value="pendiente">Pending</SelectItem>
                <SelectItem value="facturada">Invoiced</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          >
            <Filter className="h-4 w-4" />
            More filters
          </Button>
        </div>

        {/* Advanced Filters */}
        <Collapsible open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
          <CollapsibleContent>
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-sm flex items-center justify-between">
                  Advanced Filters
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsFiltersOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label>Date range</Label>
                    <div className="flex gap-2">
                      <Input type="date" placeholder="From" />
                      <Input type="date" placeholder="To" />
                    </div>
                  </div>
                  <div>
                    <Label>Minimum amount</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div>
                    <Label>Seller</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All</SelectItem>
                        <SelectItem value="juan-perez">Juan Pérez</SelectItem>
                        <SelectItem value="maria-garcia">
                          María García
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Payment method</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All</SelectItem>
                        <SelectItem value="efectivo">Cash</SelectItem>
                        <SelectItem value="transferencia">
                          Bank transfer
                        </SelectItem>
                        <SelectItem value="tarjeta">Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm">
                    Clear filters
                  </Button>
                  <Button size="sm" className="bg-green-500 hover:bg-green-600">
                    Apply filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Table */}
        <div className="border rounded-md bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-medium">
                  Client <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Document <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Date <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Products <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Quantity <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Total <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ventasData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.cliente}</TableCell>
                  <TableCell>{item.documento}</TableCell>
                  <TableCell>{item.fecha}</TableCell>
                  <TableCell>{item.productos}</TableCell>
                  <TableCell>{item.cantidad}</TableCell>
                  <TableCell className="font-medium">{item.total}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        item.estado === "Completada"
                          ? "bg-green-100 text-green-800"
                          : item.estado === "Pendiente"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {item.estado === "Completada"
                        ? "Completed"
                        : item.estado === "Pendiente"
                        ? "Pending"
                        : "Invoiced"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        className="text-blue-500 h-auto p-0"
                        onClick={() => handleViewDetail(item)}
                      >
                        View Detail
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Tabs>

      {/* Modal Nueva Venta */}
      <Dialog open={isNewVentaOpen} onOpenChange={setIsNewVentaOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Register New Sale</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cliente">Client</Label>
                <Select
                  value={ventaData.cliente}
                  onValueChange={(value) =>
                    setVentaData({ ...ventaData, cliente: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="empresa-abc">Empresa ABC</SelectItem>
                    <SelectItem value="corporacion-xyz">
                      Corporación XYZ
                    </SelectItem>
                    <SelectItem value="servicios-def">Servicios DEF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="vendedor">Seller</Label>
                <Select
                  value={ventaData.vendedor}
                  onValueChange={(value) =>
                    setVentaData({ ...ventaData, vendedor: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select seller" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="juan-perez">Juan Pérez</SelectItem>
                    <SelectItem value="maria-garcia">María García</SelectItem>
                    <SelectItem value="carlos-lopez">Carlos López</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="productos">Products/Services</Label>
                <Input
                  id="productos"
                  value={ventaData.productos}
                  onChange={(e) =>
                    setVentaData({ ...ventaData, productos: e.target.value })
                  }
                  placeholder="Laptop, Mouse, etc."
                />
              </div>
              <div>
                <Label htmlFor="cantidad">Total quantity</Label>
                <Input
                  id="cantidad"
                  type="number"
                  value={ventaData.cantidad}
                  onChange={(e) =>
                    setVentaData({ ...ventaData, cantidad: e.target.value })
                  }
                  placeholder="1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="precioUnitario">Unit price</Label>
                <Input
                  id="precioUnitario"
                  type="number"
                  value={ventaData.precioUnitario}
                  onChange={(e) =>
                    setVentaData({
                      ...ventaData,
                      precioUnitario: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="descuento">Discount</Label>
                <Input
                  id="descuento"
                  type="number"
                  value={ventaData.descuento}
                  onChange={(e) =>
                    setVentaData({ ...ventaData, descuento: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="metodoPago">Payment method</Label>
              <Select
                value={ventaData.metodoPago}
                onValueChange={(value) =>
                  setVentaData({ ...ventaData, metodoPago: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="efectivo">Cash</SelectItem>
                  <SelectItem value="transferencia">Bank transfer</SelectItem>
                  <SelectItem value="tarjeta">Credit/Debit card</SelectItem>
                  <SelectItem value="cheque">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="notas">Additional notes</Label>
              <Input
                id="notas"
                value={ventaData.notas}
                onChange={(e) =>
                  setVentaData({ ...ventaData, notas: e.target.value })
                }
                placeholder="Additional information about the sale"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsNewVentaOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleNewVenta}
              className="bg-green-500 hover:bg-green-600"
            >
              Register Sale
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Ver Detalle */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Sale Detail
            </DialogTitle>
          </DialogHeader>
          {selectedVenta && (
            <div className="grid gap-6 py-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">General Information</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Client:</span>
                    <span>{selectedVenta.cliente}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Document:</span>
                    <span>{selectedVenta.documento}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Date:</span>
                    <span>{selectedVenta.fecha}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Seller:</span>
                    <span>{selectedVenta.vendedor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Payment method:</span>
                    <span>{selectedVenta.metodoPago}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Sold Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {selectedVenta.detalles.map(
                      (detalle: any, index: number) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b last:border-b-0"
                        >
                          <div>
                            <div className="font-medium">
                              {detalle.producto}
                            </div>
                            <div className="text-sm text-gray-500">
                              Quantity: {detalle.cantidad}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{detalle.precio}</div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Payment Summary</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{selectedVenta.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span className="text-red-600">
                      {selectedVenta.descuento}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes:</span>
                    <span>{selectedVenta.impuestos}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-green-600">
                        {selectedVenta.total}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDetailModalOpen(false)}
            >
              Close
            </Button>
            <Button className="bg-green-500 hover:bg-green-600">
              Print Invoice
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
