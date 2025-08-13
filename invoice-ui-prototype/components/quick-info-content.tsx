"use client";
import {
  CircleDollarSign,
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  MapPin,
  Users,
  Calendar,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { SuspenseFallback } from "./loading-component";

export function QuickInfoContent() {
  // Simulated data for the dashboard
  type Producto = {
    nombre: string;
    stock: number | string;
    minimo: number;
    dias: number;
  };

  type InventarioPais = {
    total: number | string;
    productos: Producto[];
  };

  type InventarioData = {
    colombia: InventarioPais;
    mexico: InventarioPais;
  };

  type Cliente = {
    nombre: string;
    pais: string;
    monto: number;
  };

  type VentasData = {
    totalMes: number | string;
    metaMes: number | string;
    crecimiento: number | string;
    topClientes: Cliente[];
  };

  type FinancieroData = {
    cuentasPorCobrar: number | string;
    cuentasPorPagar: number | string;
    dso: number | string;
    dpo: number | string;
    flujoEfectivo: number | string;
    tasaRecuperacion: number | string;
  };

  const inventarioData: InventarioData = {
    colombia: {
      total: 1700,
      productos: [
        { nombre: "Hass Avocado", stock: 1500, minimo: 500, dias: 12 },
        { nombre: "Tommy Mango", stock: 200, minimo: 300, dias: 5 },
      ],
    },
    mexico: {
      total: 1150,
      productos: [
        { nombre: "Persian Lime", stock: 800, minimo: 400, dias: 18 },
        { nombre: "Gold Pineapple", stock: 350, minimo: 200, dias: 10 },
      ],
    },
  };

  const ventasData: VentasData = {
    totalMes: 45750,
    metaMes: 50000,
    crecimiento: 12.5,
    topClientes: [
      { nombre: "Supermarkets ABC", pais: "Colombia", monto: 12500 },
      { nombre: "Distributor XYZ", pais: "Mexico", monto: 8800 },
      { nombre: "Markets GHI", pais: "Mexico", monto: 9500 },
    ],
  };

  const financieroData: FinancieroData = {
    cuentasPorCobrar: 25800,
    cuentasPorPagar: 18300,
    dso: 33.2,
    dpo: 28.5,
    flujoEfectivo: 7500,
    tasaRecuperacion: 87.3,
  };

  ventasData.totalMes = "--";
  ventasData.metaMes = "--";
  ventasData.crecimiento = "--";

  inventarioData.colombia.total = "--";
  inventarioData.colombia.productos.forEach((producto) => {
    producto.stock = "--";
  });
  inventarioData.mexico.total = "--";
  inventarioData.mexico.productos.forEach((producto) => {
    producto.stock = "--";
  });

  financieroData.cuentasPorCobrar = "--";
  financieroData.cuentasPorPagar = "--";
  financieroData.dso = "--";
  financieroData.dpo = "--";
  financieroData.flujoEfectivo = "--";
  financieroData.tasaRecuperacion = "--";

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-col overflow-auto">
        <Tabs defaultValue="resumen" className="px-4">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger
              value="resumen"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Executive Summary
            </TabsTrigger>
            <TabsTrigger
              value="operaciones"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Operations by Country
            </TabsTrigger>
            <TabsTrigger
              value="financiero"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
            >
              Financial Flow
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resumen" className="mt-4">
            {/* Main KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    SALES THIS MONTH
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    USD${ventasData.totalMes.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span>+{ventasData.crecimiento}% vs previous month</span>
                  </div>
                  <Progress value={0} className="mt-2 h-2" />
                  <div className="text-xs text-gray-500 mt-1">
                    Goal: USD${ventasData.metaMes.toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    TOTAL INVENTORY
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {(
                      inventarioData.colombia.total +
                      inventarioData.mexico.total
                    ).toLocaleString()}{" "}
                    kg
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>
                      Colombia: {inventarioData.colombia.total.toLocaleString()}{" "}
                      kg
                    </span>
                    <span>
                      Mexico: {inventarioData.mexico.total.toLocaleString()} kg
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Average rotation</span>
                      <span className="font-medium">2.9 turns/month</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
                    <CircleDollarSign className="h-4 w-4" />
                    CASH FLOW
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    USD${financieroData.flujoEfectivo.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    <div className="flex justify-between">
                      <span>Receivable:</span>
                      <span>
                        USD${financieroData.cuentasPorCobrar.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payable:</span>
                      <span>
                        USD${financieroData.cuentasPorPagar.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    AVERAGE DAYS
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-lg font-bold text-yellow-600">
                        {financieroData.dso}
                      </div>
                      <div className="text-xs text-gray-500">
                        DSO (Receivable)
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-green-600">
                        {financieroData.dpo}
                      </div>
                      <div className="text-xs text-gray-500">DPO (Payable)</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Recovery rate: {financieroData.tasaRecuperacion}%
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Inventory by country */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Inventory Colombia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inventarioData.colombia.productos.map(
                      (producto, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-medium">
                                {producto.nombre}
                              </span>
                              <span className="text-sm text-gray-500">
                                {producto.stock} kg
                              </span>
                            </div>
                            <Progress
                              value={0}
                              className={`h-2 ${
                                typeof producto.stock === "number" &&
                                producto.stock < producto.minimo
                                  ? "bg-red-100"
                                  : "bg-green-100"
                              }`}
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                              <span>Min: {producto.minimo} kg</span>
                              <span>{producto.dias} days inventory</span>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Inventory Mexico
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inventarioData.mexico.productos.map((producto, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-medium">
                              {producto.nombre}
                            </span>
                            <span className="text-sm text-gray-500">
                              {producto.stock} kg
                            </span>
                          </div>
                          <Progress value={0} className="h-2 bg-green-100" />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Min: {producto.minimo} kg</span>
                            <span>{producto.dias} days inventory</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top clients and upcoming activities */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Top Clients of the Month
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {ventasData.topClientes.map((cliente, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 rounded hover:bg-gray-50"
                      >
                        <div>
                          <div className="font-medium">{cliente.nombre}</div>
                          <div className="text-sm text-gray-500">
                            {cliente.pais}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            USD${cliente.monto.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            #{index + 1}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Upcoming Activities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">Inventory review</div>
                        <div className="text-sm text-gray-500">
                          Tomorrow - Bogotá Warehouse
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">
                          Shipment to Supermarkets ABC
                        </div>
                        <div className="text-sm text-gray-500">
                          Mar 25 - 1,200 kg Avocado
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">Merchandise reception</div>
                        <div className="text-sm text-gray-500">
                          Mar 28 - Persian Lime Mexico
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">
                          Meeting with Distributor XYZ
                        </div>
                        <div className="text-sm text-gray-500">
                          Mar 30 - Price negotiation
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operaciones" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Colombia Operations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-yellow-500" />
                    Colombia Operations
                  </CardTitle>
                  <CardDescription>
                    Warehouses: Bogotá Central, Medellín Norte
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded">
                        <div className="text-2xl font-bold text-blue-600">
                          1,700
                        </div>
                        <div className="text-sm text-gray-600">kg in stock</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded">
                        <div className="text-2xl font-bold text-green-600">
                          USD$7,500
                        </div>
                        <div className="text-sm text-gray-600">Receivable</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Main products:</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Hass Avocado</span>
                          <span className="font-medium">1,500 kg</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Tommy Mango</span>
                          <span className="font-medium text-red-600">
                            200 kg⚠️
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Active clients:</h4>
                      <div className="space-y-1 text-sm">
                        <div>• Supermarkets ABC</div>
                        <div>• Fruit shops DEF</div>
                        <div>• Local Markets</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Mexico Operations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-500" />
                    Mexico Operations
                  </CardTitle>
                  <CardDescription>
                    Warehouses: Mexico City South, Guadalajara East
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded">
                        <div className="text-2xl font-bold text-blue-600">
                          1,150
                        </div>
                        <div className="text-sm text-gray-600">kg in stock</div>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded">
                        <div className="text-2xl font-bold text-yellow-600">
                          USD$18,300
                        </div>
                        <div className="text-sm text-gray-600">Receivable</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Main products:</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Persian Lime</span>
                          <span className="font-medium">800 kg</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Gold Pineapple</span>
                          <span className="font-medium">350 kg</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Active clients:</h4>
                      <div className="space-y-1 text-sm">
                        <div>• Distributor XYZ</div>
                        <div>• Markets GHI</div>
                        <div>• Regional Chains</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Conceptual Map */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Operations Map</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-100 rounded-md flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500">Interactive operations map</p>
                    <p className="text-sm text-gray-400">
                      Visualization of warehouses, distribution routes, and
                      clients
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financiero" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Financial summary */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Projected Cash Flow</CardTitle>
                  <CardDescription>
                    Next 30 days - Income vs Expenses
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gray-50 rounded-md flex items-center justify-center">
                    <div className="text-center">
                      <TrendingUp className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                      <p className="text-gray-500">Cash flow chart</p>
                      <p className="text-sm text-gray-400">
                        Projection based on AR, AP, and estimated sales
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center p-3 bg-green-50 rounded">
                      <div className="text-lg font-bold text-green-600">
                        USD$15,200
                      </div>
                      <div className="text-sm text-gray-600">
                        Expected income
                      </div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded">
                      <div className="text-lg font-bold text-red-600">
                        USD$12,800
                      </div>
                      <div className="text-sm text-gray-600">
                        Scheduled expenses
                      </div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="text-lg font-bold text-blue-600">
                        USD$2,400
                      </div>
                      <div className="text-sm text-gray-600">Net flow</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key financial indicators */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">DSO (Days Receivable)</span>
                        <span className="font-medium">
                          {financieroData.dso} days
                        </span>
                      </div>
                      <Progress value={0} className="h-2" />
                      <div className="text-xs text-gray-500 mt-1">
                        Goal: 25 days
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">DPO (Days Payable)</span>
                        <span className="font-medium">
                          {financieroData.dpo} days
                        </span>
                      </div>
                      <Progress value={0} className="h-2" />
                      <div className="text-xs text-gray-500 mt-1">
                        Optimal: 30-35 days
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">Recovery rate</span>
                        <span className="font-medium">
                          {financieroData.tasaRecuperacion}%
                        </span>
                      </div>
                      <Progress value={0} className="h-2" />
                      <div className="text-xs text-gray-500 mt-1">
                        Goal: 90%
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="text-sm font-medium mb-2">
                        Operating balance
                      </div>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>AR/AP Ratio:</span>
                          <span>
                            {(
                              Number(financieroData.cuentasPorCobrar) /
                              Number(financieroData.cuentasPorPagar)
                            ).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Working capital:</span>
                          <span>
                            USD$
                            {(
                              Number(financieroData.cuentasPorCobrar) -
                              Number(financieroData.cuentasPorPagar)
                            ).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming payments and collections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-500" />
                    Upcoming Collections (7 days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                      <div>
                        <div className="font-medium">Supermarkets ABC</div>
                        <div className="text-sm text-gray-500">Due: Mar 25</div>
                      </div>
                      <div className="text-green-600 font-medium">
                        USD$7,500
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                      <div>
                        <div className="font-medium">Distributor XYZ</div>
                        <div className="text-sm text-gray-500">
                          Overdue: 5 days
                        </div>
                      </div>
                      <div className="text-yellow-600 font-medium">
                        USD$8,800
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                      <div>
                        <div className="font-medium">Markets GHI</div>
                        <div className="text-sm text-gray-500">
                          Overdue: 10 days
                        </div>
                      </div>
                      <div className="text-red-600 font-medium">USD$9,500</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-red-500" />
                    Upcoming Payments (7 days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <div>
                        <div className="font-medium">Avocado Supplier CO</div>
                        <div className="text-sm text-gray-500">Due: Mar 26</div>
                      </div>
                      <div className="text-blue-600 font-medium">USD$5,200</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <div>
                        <div className="font-medium">Mexico Transport</div>
                        <div className="text-sm text-gray-500">Due: Mar 28</div>
                      </div>
                      <div className="text-blue-600 font-medium">USD$1,800</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <div>
                        <div className="font-medium">Logistics Services</div>
                        <div className="text-sm text-gray-500">Due: Mar 30</div>
                      </div>
                      <div className="text-blue-600 font-medium">USD$2,300</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
