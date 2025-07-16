"use client";

import { useState } from "react";
import {
  ChevronDown,
  Filter,
  MoreVertical,
  Plus,
  Search,
  X,
  Package,
  AlertTriangle,
  Map,
  BarChart2,
  Clock,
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";

export function InventarioContent() {
  const [selectedTab, setSelectedTab] = useState("productos");
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isMapViewOpen, setIsMapViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  // States for add product form
  const [productData, setProductData] = useState({
    codigo: "",
    nombre: "",
    categoria: "",
    descripcion: "",
    precio: "",
    stockMinimo: "",
    paisOrigen: "",
    // Inventory-specific fields
    cajas: "",
    cantidadPorCaja: "",
    pesoTotal: "",
    pesoUnitario: "",
    dimensiones: {
      largo: "",
      ancho: "",
      alto: "",
    },
    ubicacion: "",
    lote: "",
    fechaRecepcion: "",
    fechaVencimiento: "",
    almacen: "",
  });

  // Inventory data adapted for fruits
  const inventarioData = [
    {
      id: 1,
      codigo: "FRUT-001",
      nombre: "Hass Avocado",
      categoria: "Fruits",
      stock: 1500,
      stockMinimo: 500,
      precio: "USD$2.50/kg",
      estado: "Available",
      cajas: 150,
      pesoTotal: "1500 kg",
      ubicacion: "A-1-2",
      paisOrigen: "Colombia",
      almacen: "Bogotá Central",
      diasInventario: 12,
      rotacion: 2.5,
      tasaMerma: "2%",
      fechaRecepcion: "03/15/2024",
      fechaVencimiento: "03/30/2024",
      diasRestantes: 15,
    },
    {
      id: 2,
      codigo: "FRUT-002",
      nombre: "Tommy Mango",
      categoria: "Fruits",
      stock: 200,
      stockMinimo: 300,
      precio: "USD$1.80/kg",
      estado: "Low Stock",
      cajas: 20,
      pesoTotal: "200 kg",
      ubicacion: "B-2-1",
      paisOrigen: "Colombia",
      almacen: "Medellín Norte",
      diasInventario: 5,
      rotacion: 4.2,
      tasaMerma: "3.5%",
      fechaRecepcion: "03/18/2024",
      fechaVencimiento: "03/25/2024",
      diasRestantes: 5,
    },
    {
      id: 3,
      codigo: "FRUT-003",
      nombre: "Persian Lime",
      categoria: "Citrus",
      stock: 800,
      stockMinimo: 400,
      precio: "USD$1.20/kg",
      estado: "Available",
      cajas: 80,
      pesoTotal: "800 kg",
      ubicacion: "C-3-4",
      paisOrigen: "Mexico",
      almacen: "Mexico City South",
      diasInventario: 18,
      rotacion: 1.8,
      tasaMerma: "1.2%",
      fechaRecepcion: "03/10/2024",
      fechaVencimiento: "04/10/2024",
      diasRestantes: 25,
    },
    {
      id: 4,
      codigo: "FRUT-004",
      nombre: "Gold Pineapple",
      categoria: "Fruits",
      stock: 350,
      stockMinimo: 200,
      precio: "USD$1.50/kg",
      estado: "Available",
      cajas: 35,
      pesoTotal: "350 kg",
      ubicacion: "D-1-3",
      paisOrigen: "Mexico",
      almacen: "Guadalajara East",
      diasInventario: 10,
      rotacion: 3.0,
      tasaMerma: "2.8%",
      fechaRecepcion: "03/12/2024",
      fechaVencimiento: "04/02/2024",
      diasRestantes: 18,
    },
  ];

  // Data for charts and visualizations
  const inventarioPorPais = {
    Colombia: 1700,
    Mexico: 1150,
  };

  const inventarioPorFruta = {
    "Hass Avocado": 1500,
    "Tommy Mango": 200,
    "Persian Lime": 800,
    "Gold Pineapple": 350,
  };

  const almacenes = [
    {
      nombre: "Bogotá Central",
      pais: "Colombia",
      latitud: 4.6097,
      longitud: -74.0817,
      stock: 1200,
    },
    {
      nombre: "Medellín Norte",
      pais: "Colombia",
      latitud: 6.2476,
      longitud: -75.5658,
      stock: 500,
    },
    {
      nombre: "Mexico City South",
      pais: "Mexico",
      latitud: 19.4326,
      longitud: -99.1332,
      stock: 800,
    },
    {
      nombre: "Guadalajara East",
      pais: "Mexico",
      latitud: 20.6597,
      longitud: -103.3496,
      stock: 350,
    },
  ];

  const handleAddProduct = () => {
    console.log("Adding product:", productData);
    setIsAddProductOpen(false);
    // Reset form
    setProductData({
      codigo: "",
      nombre: "",
      categoria: "",
      descripcion: "",
      precio: "",
      stockMinimo: "",
      paisOrigen: "",
      cajas: "",
      cantidadPorCaja: "",
      pesoTotal: "",
      pesoUnitario: "",
      dimensiones: { largo: "", ancho: "", alto: "" },
      ubicacion: "",
      lote: "",
      fechaRecepcion: "",
      fechaVencimiento: "",
      almacen: "",
    });
  };

  const handleEditProduct = (product: any) => {
    setSelectedProduct(product);
    setIsEditProductOpen(true);
  };

  const getEstadoSemaforo = (diasRestantes: number) => {
    if (diasRestantes <= 5) return "bg-red-500";
    if (diasRestantes <= 10) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium">Fruit Inventory</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setIsMapViewOpen(true)}
          >
            <Map className="h-4 w-4" />
            View Map
          </Button>
          <Button
            className="bg-green-500 hover:bg-green-600"
            onClick={() => setIsAddProductOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <Package className="h-4 w-4" />
              TOTAL STOCK
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">-- kg</div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Colombia: -- kg</span>
              <span>Mexico: -- kg</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              STOCK ALERTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              -- products below minimum
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <BarChart2 className="h-4 w-4" />
              AVERAGE TURNOVER
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">--</div>
            <div className="text-xs text-gray-500 mt-1">Turns per month</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              INVENTORY DAYS (DIO)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">--</div>
            <div className="text-xs text-gray-500 mt-1">General average</div>
          </CardContent>
        </Card>
      </div>

      {/* Stacked bar chart: inventory by country and fruit type */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-md">
            Inventory by Country and Fruit Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Colombia</span>
                <span className="text-sm text-gray-500">-- kg</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full"></div>
              <div className="flex text-xs mt-1">
                <div className="flex items-center mr-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                  <span>Product 1 (-- kg)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
                  <span>Product 2 (-- kg)</span>
                </div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Mexico</span>
                <span className="text-sm text-gray-500">-- kg</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full"></div>
              <div className="flex text-xs mt-1">
                <div className="flex items-center mr-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
                  <span>Product 3 (-- kg)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-1"></div>
                  <span>Product 4 (-- kg)</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="w-full"
      >
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger
            value="productos"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Fruits
          </TabsTrigger>
          <TabsTrigger
            value="almacenes"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Warehouses
          </TabsTrigger>
          <TabsTrigger
            value="rotacion"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Turnover
          </TabsTrigger>
          <TabsTrigger
            value="proyecciones"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Projections
          </TabsTrigger>
        </TabsList>

        {/* Filters and Search */}
        <div className="flex justify-between items-center mt-6 mb-4">
          <div className="flex gap-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input className="pl-10" placeholder="Search fruit or code..." />
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Country of origin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">All countries</SelectItem>
                <SelectItem value="colombia">Colombia</SelectItem>
                <SelectItem value="mexico">Mexico</SelectItem>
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
                    <Label>Inventory days</Label>
                    <div className="flex gap-2">
                      <Input type="number" placeholder="Min" />
                      <Input type="number" placeholder="Max" />
                    </div>
                  </div>
                  <div>
                    <Label>Warehouse</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All warehouses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All warehouses</SelectItem>
                        <SelectItem value="bogota">Bogotá Central</SelectItem>
                        <SelectItem value="medellin">Medellín Norte</SelectItem>
                        <SelectItem value="cdmx">Mexico City South</SelectItem>
                        <SelectItem value="guadalajara">
                          Guadalajara East
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Shrinkage rate</Label>
                    <div className="flex gap-2">
                      <Input type="number" placeholder="0%" />
                      <Input type="number" placeholder="5%" />
                    </div>
                  </div>
                  <div>
                    <Label>Expiration date</Label>
                    <div className="flex gap-2">
                      <Input type="date" />
                      <Input type="date" />
                    </div>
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
                  Code <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Fruit <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Country <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Stock (kg) <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">Boxes</TableHead>
                <TableHead className="font-medium">Warehouse</TableHead>
                <TableHead className="font-medium">DIO</TableHead>
                <TableHead className="font-medium">Turnover</TableHead>
                <TableHead className="font-medium">Shrinkage</TableHead>
                <TableHead className="font-medium">Expiration</TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventarioData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.codigo}</TableCell>
                  <TableCell>{item.nombre}</TableCell>
                  <TableCell>{item.paisOrigen}</TableCell>
                  <TableCell>
                    <span
                      className={
                        item.stock <= item.stockMinimo && item.stockMinimo > 0
                          ? "text-red-600 font-medium"
                          : ""
                      }
                    >
                      {item.stock}
                    </span>
                  </TableCell>
                  <TableCell>{item.cajas}</TableCell>
                  <TableCell>{item.almacen}</TableCell>
                  <TableCell>{item.diasInventario}</TableCell>
                  <TableCell>{item.rotacion}</TableCell>
                  <TableCell>{item.tasaMerma}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${getEstadoSemaforo(
                          item.diasRestantes
                        )}`}
                      ></div>
                      <span>{item.fechaVencimiento}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        item.estado === "Available"
                          ? "bg-green-100 text-green-800"
                          : item.estado === "Low Stock"
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {item.estado}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        className="text-blue-500 h-auto p-0"
                        onClick={() => handleEditProduct(item)}
                      >
                        Edit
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

      {/* Add Product Modal */}
      <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Fruit to Inventory</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="codigo">Product code</Label>
                    <Input
                      id="codigo"
                      value={productData.codigo}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          codigo: e.target.value,
                        })
                      }
                      placeholder="FRUT-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="nombre">Fruit name</Label>
                    <Input
                      id="nombre"
                      value={productData.nombre}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          nombre: e.target.value,
                        })
                      }
                      placeholder="E.g.: Hass Avocado"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="categoria">Category</Label>
                    <Select
                      value={productData.categoria}
                      onValueChange={(value) =>
                        setProductData({ ...productData, categoria: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="frutas">Fruits</SelectItem>
                        <SelectItem value="citricos">Citrus</SelectItem>
                        <SelectItem value="tropicales">Tropical</SelectItem>
                        <SelectItem value="exoticas">Exotic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="paisOrigen">Country of origin</Label>
                    <Select
                      value={productData.paisOrigen}
                      onValueChange={(value) =>
                        setProductData({ ...productData, paisOrigen: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="colombia">Colombia</SelectItem>
                        <SelectItem value="mexico">Mexico</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="precio">Price per kg (USD)</Label>
                    <Input
                      id="precio"
                      value={productData.precio}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          precio: e.target.value,
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="almacen">Warehouse</Label>
                    <Select
                      value={productData.almacen}
                      onValueChange={(value) =>
                        setProductData({ ...productData, almacen: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select warehouse" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bogota">Bogotá Central</SelectItem>
                        <SelectItem value="medellin">Medellín Norte</SelectItem>
                        <SelectItem value="cdmx">Mexico City South</SelectItem>
                        <SelectItem value="guadalajara">
                          Guadalajara East
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="descripcion">Description</Label>
                  <Textarea
                    id="descripcion"
                    value={productData.descripcion}
                    onChange={(e) =>
                      setProductData({
                        ...productData,
                        descripcion: e.target.value,
                      })
                    }
                    placeholder="Fruit description"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Inventory and Storage */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Inventory and Storage
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="cajas">Number of boxes</Label>
                    <Input
                      id="cajas"
                      type="number"
                      value={productData.cajas}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          cajas: e.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cantidadPorCaja">Kg per box</Label>
                    <Input
                      id="cantidadPorCaja"
                      type="number"
                      value={productData.cantidadPorCaja}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          cantidadPorCaja: e.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="stockMinimo">Minimum stock (kg)</Label>
                    <Input
                      id="stockMinimo"
                      type="number"
                      value={productData.stockMinimo}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          stockMinimo: e.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ubicacion">Warehouse location</Label>
                    <Input
                      id="ubicacion"
                      value={productData.ubicacion}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          ubicacion: e.target.value,
                        })
                      }
                      placeholder="E.g.: A-1-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lote">Batch number</Label>
                    <Input
                      id="lote"
                      value={productData.lote}
                      onChange={(e) =>
                        setProductData({ ...productData, lote: e.target.value })
                      }
                      placeholder="E.g.: LOT-2024-001"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dates and Freshness */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Dates and Freshness
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fechaRecepcion">Reception date</Label>
                    <Input
                      id="fechaRecepcion"
                      type="date"
                      value={productData.fechaRecepcion}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          fechaRecepcion: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="fechaVencimiento">Expiration date</Label>
                    <Input
                      id="fechaVencimiento"
                      type="date"
                      value={productData.fechaVencimiento}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          fechaVencimiento: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pesoTotal">Total weight (kg)</Label>
                    <Input
                      id="pesoTotal"
                      type="number"
                      value={productData.pesoTotal}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          pesoTotal: e.target.value,
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pesoUnitario">
                      Average unit weight (kg)
                    </Label>
                    <Input
                      id="pesoUnitario"
                      type="number"
                      value={productData.pesoUnitario}
                      onChange={(e) =>
                        setProductData({
                          ...productData,
                          pesoUnitario: e.target.value,
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsAddProductOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddProduct}
              className="bg-green-500 hover:bg-green-600"
            >
              Add Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Warehouses Map Modal */}
      <Dialog open={isMapViewOpen} onOpenChange={setIsMapViewOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Map className="h-5 w-5" />
              Warehouses Map and Stock Levels
            </DialogTitle>
          </DialogHeader>
          <div className="h-[400px] bg-gray-100 rounded-md flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 mb-2">Interactive warehouses map</p>
              <p className="text-sm text-gray-400">
                Here you would see a map with the locations of warehouses in
                Colombia and Mexico
              </p>
              <div className="grid grid-cols-2 gap-4 mt-4">
                {almacenes.map((almacen, index) => (
                  <Card key={index} className="p-2">
                    <div className="font-medium">{almacen.nombre}</div>
                    <div className="text-sm text-gray-500">{almacen.pais}</div>
                    <div className="mt-2">
                      <div className="text-xs mb-1 flex justify-between">
                        <span>Stock:</span>
                        <span>{almacen.stock} kg</span>
                      </div>
                      <Progress
                        value={(almacen.stock / 1500) * 100}
                        className="h-2"
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setIsMapViewOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={isEditProductOpen} onOpenChange={setIsEditProductOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="text-center">
              <div className="text-lg font-medium">
                Edit: {selectedProduct?.nombre}
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Edit functionality in development
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditProductOpen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
