"use client";
import Link from "next/link";
import {
  CircleDollarSign,
  Menu,
  PenLine,
  Plus,
  RefreshCcw,
  Search,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  MapPin,
  Users,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import { SettingsModal } from "@/components/settings-modal";

export function DashboardContent() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex h-16 items-center justify-between border-b px-4">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <Menu className="h-5 w-5" />
          <span className="text-lg">Executive Dashboard - Fruits</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon">
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <RefreshCcw className="h-5 w-5" />
          </Button>
          <SettingsModal />
          <Link href="/account-settings">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-800 text-white cursor-pointer">
              <span className="text-xs font-bold">C</span>
            </div>
          </Link>
        </div>
      </header>

      <div className="flex flex-col overflow-auto">
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded border bg-gray-100">
              <img src="/logocimaverde.png" alt="" />
            </div>
            <div>
              <h1 className="text-2xl font-medium">Executive Dashboard</h1>
              <p className="text-gray-600">
                Fruit Commercialization - Colombia & Mexico
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/create-invoice">
              <Button className="bg-green-500 hover:bg-green-600">
                <Plus className="h-4 w-4 mr-2" />
                New Invoice
              </Button>
            </Link>
            <Link href="/inventario">
              <Button variant="outline">
                <Package className="h-4 w-4 mr-2" />
                View Inventory
              </Button>
            </Link>
          </div>
        </div>

        {/* Alertas importantes */}
        <div className="px-4 mb-4">
          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Important Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="p-2 rounded text-xs bg-red-50 text-red-700">
                  No data available
                </div>
                <div className="p-2 rounded text-xs bg-yellow-50 text-yellow-700">
                  No data available
                </div>
                <div className="p-2 rounded text-xs bg-blue-50 text-blue-700">
                  No data available
                </div>
                <div className="p-2 rounded text-xs bg-green-50 text-green-700">
                  No data available
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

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
            <div className="flex justify-between mb-4">
              <Button variant="outline" className="gap-2">
                <PenLine className="h-4 w-4" />
                <span>Customize dashboard</span>
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm">REAL-TIME MODE</span>
                <Switch defaultChecked />
              </div>
            </div>

            {/* KPIs principales - sin datos */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    SALES THIS MONTH
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">--</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span>No data</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Goal: --</div>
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
                  <div className="text-2xl font-bold text-blue-600">-- kg</div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Colombia: -- kg</span>
                    <span>México: -- kg</span>
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Average rotation</span>
                      <span className="font-medium">--</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Goal: --</div>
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
                  <div className="text-2xl font-bold text-purple-600">--</div>
                  <div className="text-xs text-gray-500 mt-1">
                    <div className="flex justify-between">
                      <span>Receivable:</span>
                      <span>--</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payable:</span>
                      <span>--</span>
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
                        --
                      </div>
                      <div className="text-xs text-gray-500">
                        DSO (Receivable)
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-green-600">--</div>
                      <div className="text-xs text-gray-500">DPO (Payable)</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Recovery rate: --%
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sección de inventario por país - sin datos */}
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
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">Product 1</span>
                          <span className="text-sm text-gray-500">-- kg</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded"></div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Min: -- kg</span>
                          <span>-- days inventory</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">Product 2</span>
                          <span className="text-sm text-gray-500">-- kg</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded"></div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Min: -- kg</span>
                          <span>-- days inventory</span>
                        </div>
                      </div>
                    </div>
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
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">Product 1</span>
                          <span className="text-sm text-gray-500">-- kg</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded"></div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Min: -- kg</span>
                          <span>-- days inventory</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">Product 2</span>
                          <span className="text-sm text-gray-500">-- kg</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded"></div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Min: -- kg</span>
                          <span>-- days inventory</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top clientes y próximas actividades - sin datos */}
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
                    <div className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                      <div>
                        <div className="font-medium">Client 1</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">--</div>
                        <div className="text-xs text-gray-500">#1</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                      <div>
                        <div className="font-medium">Client 2</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">--</div>
                        <div className="text-xs text-gray-500">#2</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                      <div>
                        <div className="font-medium">Client 3</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">--</div>
                        <div className="text-xs text-gray-500">#3</div>
                      </div>
                    </div>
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
                        <div className="font-medium">Activity 1</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">Activity 2</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">Activity 3</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded hover:bg-gray-50">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium">Activity 4</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operaciones" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Operaciones Colombia - sin datos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-yellow-500" />
                    Operations Colombia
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
                          --
                        </div>
                        <div className="text-sm text-gray-600">kg in stock</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded">
                        <div className="text-2xl font-bold text-green-600">
                          --
                        </div>
                        <div className="text-sm text-gray-600">Receivable</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Main products:</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Product 1</span>
                          <span className="font-medium">-- kg</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Product 2</span>
                          <span className="font-medium">-- kg</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Active clients:</h4>
                      <div className="space-y-1 text-sm">
                        <div>• Client 1</div>
                        <div>• Client 2</div>
                        <div>• Client 3</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Operaciones México - sin datos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-500" />
                    Operations Mexico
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
                          --
                        </div>
                        <div className="text-sm text-gray-600">kg in stock</div>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded">
                        <div className="text-2xl font-bold text-yellow-600">
                          --
                        </div>
                        <div className="text-sm text-gray-600">Receivable</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Main products:</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Product 1</span>
                          <span className="font-medium">-- kg</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Product 2</span>
                          <span className="font-medium">-- kg</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Active clients:</h4>
                      <div className="space-y-1 text-sm">
                        <div>• Client 1</div>
                        <div>• Client 2</div>
                        <div>• Client 3</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Mapa conceptual - sin datos */}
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
              {/* Resumen financiero - sin datos */}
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
                      <div className="text-lg font-bold text-green-600">--</div>
                      <div className="text-sm text-gray-600">
                        Expected income
                      </div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded">
                      <div className="text-lg font-bold text-red-600">--</div>
                      <div className="text-sm text-gray-600">
                        Scheduled expenses
                      </div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="text-lg font-bold text-blue-600">--</div>
                      <div className="text-sm text-gray-600">Net flow</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Indicadores financieros - sin datos */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">DSO (Days Receivable)</span>
                        <span className="font-medium">--</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded"></div>
                      <div className="text-xs text-gray-500 mt-1">
                        Goal: -- days
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">DPO (Days Payable)</span>
                        <span className="font-medium">--</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded"></div>
                      <div className="text-xs text-gray-500 mt-1">
                        Optimal: -- days
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm">Recovery rate</span>
                        <span className="font-medium">--%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded"></div>
                      <div className="text-xs text-gray-500 mt-1">
                        Goal: --%
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="text-sm font-medium mb-2">
                        Operating balance
                      </div>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>AR/AP Ratio:</span>
                          <span>--</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Working capital:</span>
                          <span>--</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Próximos pagos y cobros - sin datos */}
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
                        <div className="font-medium">Client 1</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-green-600 font-medium">--</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                      <div>
                        <div className="font-medium">Client 2</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-yellow-600 font-medium">--</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                      <div>
                        <div className="font-medium">Client 3</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-red-600 font-medium">--</div>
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
                        <div className="font-medium">Supplier 1</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-blue-600 font-medium">--</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <div>
                        <div className="font-medium">Supplier 2</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-blue-600 font-medium">--</div>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <div>
                        <div className="font-medium">Supplier 3</div>
                        <div className="text-sm text-gray-500">--</div>
                      </div>
                      <div className="text-blue-600 font-medium">--</div>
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
