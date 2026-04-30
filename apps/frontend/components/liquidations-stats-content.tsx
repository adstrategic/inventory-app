"use client";

import { useState } from "react";
import {
  ChevronDown,
  Filter,
  MoreVertical,
  Plus,
  Search,
  X,
  Calculator,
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

export function LiquidationContent() {
  const [selectedTab, setSelectedTab] = useState("todas");
  const [isNewLiquidationOpen, setIsNewLiquidationOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedLiquidation, setSelectedLiquidation] = useState<any>(null);

  const [liquidationData, setLiquidationData] = useState({
    empleado: "",
    periodo: "",
    fechaInicio: "",
    fechaFin: "",
    salarioBase: "",
    horasExtras: "",
    bonificaciones: "",
    deducciones: "",
    motivoDeduccion: "",
  });

  const LiquidationsData = [
    {
      id: 1,
      empleado: "Juan Pérez",
      periodo: "March 2024",
      fechaInicio: "03/01/2024",
      fechaFin: "03/31/2024",
      salarioBase: "USD$2,000.00",
      horasExtras: "USD$150.00",
      bonificaciones: "USD$200.00",
      deducciones: "USD$300.00",
      salarioNeto: "USD$2,050.00",
      estado: "Paid",
      detalles: {
        horasTrabajadas: 160,
        horasExtrasCount: 10,
        deduccionesDetalle: [
          { concepto: "Social Security", monto: "USD$120.00" },
          { concepto: "Income Tax", monto: "USD$180.00" },
        ],
      },
    },
    {
      id: 2,
      empleado: "María García",
      periodo: "March 2024",
      fechaInicio: "03/01/2024",
      fechaFin: "03/31/2024",
      salarioBase: "USD$2,500.00",
      horasExtras: "USD$0.00",
      bonificaciones: "USD$150.00",
      deducciones: "USD$400.00",
      salarioNeto: "USD$2,250.00",
      estado: "Pending",
      detalles: {
        horasTrabajadas: 160,
        horasExtrasCount: 0,
        deduccionesDetalle: [
          { concepto: "Social Security", monto: "USD$150.00" },
          { concepto: "Income Tax", monto: "USD$250.00" },
        ],
      },
    },
  ];

  const handleNewLiquidation = () => {
    console.log("New liquidation:", liquidationData);
    setIsNewLiquidationOpen(false);
    // Reset form
    setLiquidationData({
      empleado: "",
      periodo: "",
      fechaInicio: "",
      fechaFin: "",
      salarioBase: "",
      horasExtras: "",
      bonificaciones: "",
      deducciones: "",
      motivoDeduccion: "",
    });
  };

  const handleViewDetail = (liquidation: any) => {
    setSelectedLiquidation(liquidation);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium">Payroll Liquidations</h1>
        <Button
          className="bg-green-500 hover:bg-green-600"
          onClick={() => setIsNewLiquidationOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Liquidation
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              TOTAL PAYROLL MONTH
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              -- employees processed
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">
              PENDING SETTLEMENTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">--</div>
            <div className="text-xs text-gray-500 mt-1">--</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">
              TOTAL DEDUCTIONS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              Taxes and insurance
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">
              ACTIVE EMPLOYEES
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">--</div>
            <div className="text-xs text-gray-500 mt-1">On current payroll</div>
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
            value="pendientes"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Pending
          </TabsTrigger>
          <TabsTrigger
            value="pagadas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Paid
          </TabsTrigger>
          <TabsTrigger
            value="procesando"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Processing
          </TabsTrigger>
        </TabsList>

        {/* Filters and Search */}
        <div className="flex justify-between items-center mt-6 mb-4">
          <div className="flex gap-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input className="pl-10" placeholder="Search employee..." />
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">All periods</SelectItem>
                <SelectItem value="marzo2024">March 2024</SelectItem>
                <SelectItem value="febrero2024">February 2024</SelectItem>
                <SelectItem value="enero2024">January 2024</SelectItem>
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
                    <Label>Minimum salary</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div>
                    <Label>Maximum salary</Label>
                    <Input type="number" placeholder="5000.00" />
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All</SelectItem>
                        <SelectItem value="pagada">Paid</SelectItem>
                        <SelectItem value="pendiente">Pending</SelectItem>
                        <SelectItem value="procesando">Processing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All</SelectItem>
                        <SelectItem value="ventas">Sales</SelectItem>
                        <SelectItem value="administracion">
                          Administration
                        </SelectItem>
                        <SelectItem value="it">IT</SelectItem>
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
                  Employee <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Period <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Base Salary <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Bonuses <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Deductions <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Net Salary <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {LiquidationsData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.empleado}</TableCell>
                  <TableCell>{item.periodo}</TableCell>
                  <TableCell>{item.salarioBase}</TableCell>
                  <TableCell className="text-green-600">
                    {item.bonificaciones}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {item.deducciones}
                  </TableCell>
                  <TableCell className="font-medium">
                    {item.salarioNeto}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        item.estado === "Paid"
                          ? "bg-green-100 text-green-800"
                          : item.estado === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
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
                        onClick={() => handleViewDetail(item)}
                      >
                        View Details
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

      {/* New Liquidation Modal */}
      <Dialog
        open={isNewLiquidationOpen}
        onOpenChange={setIsNewLiquidationOpen}
      >
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>New Payroll Liquidation</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="empleado">Employee</Label>
                <Select
                  value={liquidationData.empleado}
                  onValueChange={(value) =>
                    setLiquidationData({ ...liquidationData, empleado: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="juan-perez">Juan Pérez</SelectItem>
                    <SelectItem value="maria-garcia">María García</SelectItem>
                    <SelectItem value="carlos-lopez">Carlos López</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="periodo">Period</Label>
                <Input
                  id="periodo"
                  value={liquidationData.periodo}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      periodo: e.target.value,
                    })
                  }
                  placeholder="March 2024"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fechaInicio">Start date</Label>
                <Input
                  id="fechaInicio"
                  type="date"
                  value={liquidationData.fechaInicio}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      fechaInicio: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="fechaFin">End date</Label>
                <Input
                  id="fechaFin"
                  type="date"
                  value={liquidationData.fechaFin}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      fechaFin: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="salarioBase">Base salary</Label>
                <Input
                  id="salarioBase"
                  type="number"
                  value={liquidationData.salarioBase}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      salarioBase: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="horasExtras">Overtime hours</Label>
                <Input
                  id="horasExtras"
                  type="number"
                  value={liquidationData.horasExtras}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      horasExtras: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bonificaciones">Bonuses</Label>
                <Input
                  id="bonificaciones"
                  type="number"
                  value={liquidationData.bonificaciones}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      bonificaciones: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="deducciones">Deductions</Label>
                <Input
                  id="deducciones"
                  type="number"
                  value={liquidationData.deducciones}
                  onChange={(e) =>
                    setLiquidationData({
                      ...liquidationData,
                      deducciones: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="motivoDeduccion">Reason for deductions</Label>
              <Input
                id="motivoDeduccion"
                value={liquidationData.motivoDeduccion}
                onChange={(e) =>
                  setLiquidationData({
                    ...liquidationData,
                    motivoDeduccion: e.target.value,
                  })
                }
                placeholder="Social security, taxes, etc."
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsNewLiquidationOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleNewLiquidation}
              className="bg-green-500 hover:bg-green-600"
            >
              Create Liquidation
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Liquidation Details
            </DialogTitle>
          </DialogHeader>
          {selectedLiquidation && (
            <div className="grid gap-6 py-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">General Information</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Employee:</span>
                    <span>{selectedLiquidation.empleado}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Period:</span>
                    <span>{selectedLiquidation.periodo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Worked hours:</span>
                    <span>
                      {selectedLiquidation.detalles.horasTrabajadas} hours
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Overtime hours:</span>
                    <span>
                      {selectedLiquidation.detalles.horasExtrasCount} hours
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Salary Calculation</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  <div className="flex justify-between">
                    <span>Base salary:</span>
                    <span>{selectedLiquidation.salarioBase}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Overtime hours:</span>
                    <span className="text-green-600">
                      {selectedLiquidation.horasExtras}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bonuses:</span>
                    <span className="text-green-600">
                      {selectedLiquidation.bonificaciones}
                    </span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-medium">
                      <span>Subtotal:</span>
                      <span>USD$2,350.00</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Deductions</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {selectedLiquidation.detalles.deduccionesDetalle.map(
                    (deduccion: any, index: number) => (
                      <div key={index} className="flex justify-between">
                        <span>{deduccion.concepto}:</span>
                        <span className="text-red-600">{deduccion.monto}</span>
                      </div>
                    )
                  )}
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-medium">
                      <span>Total deductions:</span>
                      <span className="text-red-600">
                        {selectedLiquidation.deducciones}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Final Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Net Salary:</span>
                    <span className="text-green-600">
                      {selectedLiquidation.salarioNeto}
                    </span>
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
              Print Receipt
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
