"use client";

import { useState } from "react";
import {
  ChevronDown,
  Download,
  Filter,
  MoreVertical,
  Plus,
  Search,
  X,
  DollarSign,
  TrendingUp,
  Clock,
  AlertCircle,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";

export function AccountsReceivableContent() {
  const [selectedTab, setSelectedTab] = useState("todas");
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isClientRankingOpen, setIsClientRankingOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  const [cuentasData, setCuentasData] = useState([
    {
      id: "CXC-001",
      cliente: "Supermercados ABC",
      pais: "Colombia",
      documento: "FAC-001",
      fecha: "15/03/2024",
      vencimiento: "15/04/2024",
      monto: "USD$12,500.00",
      pagado: "USD$5,000.00",
      pendiente: "USD$7,500.00",
      estado: "Parcial",
      diasVencido: 0,
      dso: 30,
    },
    {
      id: "CXC-002",
      cliente: "Distribuidora XYZ",
      pais: "México",
      documento: "FAC-002",
      fecha: "10/03/2024",
      vencimiento: "10/04/2024",
      monto: "USD$8,800.00",
      pagado: "USD$0.00",
      pendiente: "USD$8,800.00",
      estado: "Pendiente",
      diasVencido: 5,
      dso: 35,
    },
    {
      id: "CXC-003",
      cliente: "Fruterías DEF",
      pais: "Colombia",
      documento: "FAC-003",
      fecha: "20/02/2024",
      vencimiento: "20/03/2024",
      monto: "USD$6,200.00",
      pagado: "USD$6,200.00",
      pendiente: "USD$0.00",
      estado: "Pagado",
      diasVencido: 0,
      dso: 28,
    },
    {
      id: "CXC-004",
      cliente: "Mercados GHI",
      pais: "México",
      documento: "FAC-004",
      fecha: "05/03/2024",
      vencimiento: "05/04/2024",
      monto: "USD$9,500.00",
      pagado: "USD$0.00",
      pendiente: "USD$9,500.00",
      estado: "Pendiente",
      diasVencido: 10,
      dso: 40,
    },
  ]);

  // Datos para el ranking de morosidad
  const clientesMorosos = [
    {
      cliente: "Distribuidora XYZ",
      pais: "México",
      diasPromedio: 35,
      montoVencido: "USD$8,800.00",
    },
    {
      cliente: "Mercados GHI",
      pais: "México",
      diasPromedio: 40,
      montoVencido: "USD$9,500.00",
    },
    {
      cliente: "Supermercados ABC",
      pais: "Colombia",
      diasPromedio: 30,
      montoVencido: "USD$0.00",
    },
    {
      cliente: "Fruterías DEF",
      pais: "Colombia",
      diasPromedio: 28,
      montoVencido: "USD$0.00",
    },
  ];

  // Calcular métricas
  const totalCuentasPorCobrar = cuentasData.reduce(
    (sum, cuenta) =>
      sum +
      Number.parseFloat(cuenta.pendiente.replace("USD$", "").replace(",", "")),
    0
  );
  const totalVencido = cuentasData
    .filter((cuenta) => cuenta.diasVencido > 0)
    .reduce(
      (sum, cuenta) =>
        sum +
        Number.parseFloat(
          cuenta.pendiente.replace("USD$", "").replace(",", "")
        ),
      0
    );
  const promedioDSO =
    cuentasData.reduce((sum, cuenta) => sum + cuenta.dso, 0) /
    cuentasData.length;
  const tasaRecuperacion =
    (cuentasData.reduce(
      (sum, cuenta) =>
        sum +
        Number.parseFloat(cuenta.pagado.replace("USD$", "").replace(",", "")),
      0
    ) /
      cuentasData.reduce(
        (sum, cuenta) =>
          sum +
          Number.parseFloat(cuenta.monto.replace("USD$", "").replace(",", "")),
        0
      )) *
    100;

  const handleOpenAddPayment = (id: string) => {
    setSelectedInvoice(id);
    setIsAddPaymentOpen(true);
  };

  const handleAddPayment = () => {
    if (
      !selectedInvoice ||
      selectedInvoice === "GENERAL" ||
      !paymentAmount ||
      !paymentMethod
    ) {
      alert("Por favor complete todos los campos requeridos");
      return;
    }

    const paymentAmountNum = Number.parseFloat(
      paymentAmount.replace(/[^0-9.-]+/g, "")
    );

    if (isNaN(paymentAmountNum) || paymentAmountNum <= 0) {
      alert("Por favor ingrese un monto válido");
      return;
    }

    setCuentasData((prevData) =>
      prevData.map((cuenta) => {
        if (cuenta.id === selectedInvoice) {
          const currentPagado = Number.parseFloat(
            cuenta.pagado.replace(/[^0-9.-]+/g, "")
          );
          const currentPendiente = Number.parseFloat(
            cuenta.pendiente.replace(/[^0-9.-]+/g, "")
          );
          const newPagado = currentPagado + paymentAmountNum;
          const newPendiente = Math.max(0, currentPendiente - paymentAmountNum);

          let newEstado = "Pendiente";
          if (newPendiente === 0) {
            newEstado = "Pagado";
          } else if (newPagado > 0) {
            newEstado = "Parcial";
          }

          return {
            ...cuenta,
            pagado: `USD$${newPagado.toLocaleString()}.00`,
            pendiente: `USD$${newPendiente.toLocaleString()}.00`,
            estado: newEstado,
          };
        }
        return cuenta;
      })
    );

    // Resetear el formulario
    setPaymentAmount("");
    setPaymentDate(new Date().toISOString().split("T")[0]);
    setPaymentMethod("");
    setPaymentNote("");
    setSelectedInvoice(null);
    setIsAddPaymentOpen(false);

    alert("Pago registrado exitosamente");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium">Accounts Receivable</h1>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button
            className="bg-green-500 hover:bg-green-600"
            onClick={() => setIsClientRankingOpen(true)}
          >
            <AlertCircle className="h-4 w-4 mr-2" />
            Delinquency Ranking
          </Button>
          <Button
            className="bg-green-500 hover:bg-green-600"
            onClick={() => {
              // Abrir modal para registrar pago sin factura específica
              setSelectedInvoice("GENERAL");
              setIsAddPaymentOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Register Payment
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              TOTAL RECEIVABLE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              -- pending invoices
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              AVERAGE DAYS TO RECEIVE (DSO)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">-- días</div>
            <div className="text-xs text-gray-500 mt-1">Goal: -- days</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              OVERDUE PORTFOLIO
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">--</div>
            <div className="text-xs text-gray-500 mt-1">
              -- overdue invoices
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              RECOVERY RATE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">--%</div>
            <div className="text-xs text-gray-500 mt-1">Last month</div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de composición de cartera */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-md">
            Portfolio Composition by Country
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-8">
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Colombia</span>
                <span className="text-sm text-gray-500">--</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full"></div>
              <div className="mt-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Client 1</span>
                  <span>--</span>
                </div>
                <div className="flex justify-between">
                  <span>Client 2</span>
                  <span>--</span>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">México</span>
                <span className="text-sm text-gray-500">--</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full"></div>
              <div className="mt-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Client 3</span>
                  <span>--</span>
                </div>
                <div className="flex justify-between">
                  <span>Client 4</span>
                  <span>--</span>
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
            value="vencidas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Overdue
          </TabsTrigger>
          <TabsTrigger
            value="pagadas"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Paid
          </TabsTrigger>
          <TabsTrigger
            value="parciales"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Partial Payments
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
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">All countries</SelectItem>
              <SelectItem value="colombia">Colombia</SelectItem>
              <SelectItem value="mexico">Mexico</SelectItem>
            </SelectContent>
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
                    <Label>DSO (days)</Label>
                    <div className="flex gap-2">
                      <Input type="number" placeholder="Min" />
                      <Input type="number" placeholder="Max" />
                    </div>
                  </div>
                  <div>
                    <Label>Specific client</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">All clients</SelectItem>
                        <SelectItem value="supermercados-abc">
                          Supermarkets ABC
                        </SelectItem>
                        <SelectItem value="distribuidora-xyz">
                          Distributor XYZ
                        </SelectItem>
                        <SelectItem value="fruterias-def">
                          Fruit Shops DEF
                        </SelectItem>
                        <SelectItem value="mercados-ghi">
                          Markets GHI
                        </SelectItem>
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
                  Country <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Document <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Date <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Due Date <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Total Amount <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Paid <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Outstanding <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">DSO</TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="font-medium">Days Overdue</TableHead>
                <TableHead className="font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuentasData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.cliente}</TableCell>
                  <TableCell>{item.pais}</TableCell>
                  <TableCell>{item.documento}</TableCell>
                  <TableCell>{item.fecha}</TableCell>
                  <TableCell>{item.vencimiento}</TableCell>
                  <TableCell>{item.monto}</TableCell>
                  <TableCell className="text-green-600">
                    {item.pagado}
                  </TableCell>
                  <TableCell
                    className={
                      item.pendiente === "USD$0.00"
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {item.pendiente}
                  </TableCell>
                  <TableCell>{item.dso} días</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        item.estado === "Pagado"
                          ? "bg-green-100 text-green-800"
                          : item.estado === "Pendiente"
                          ? "bg-yellow-100 text-yellow-800"
                          : item.estado === "Parcial"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {item.estado === "Pagado"
                        ? "Paid"
                        : item.estado === "Pendiente"
                        ? "Pending"
                        : item.estado === "Parcial"
                        ? "Partial"
                        : "Overdue"}
                    </span>
                  </TableCell>
                  <TableCell>
                    {item.diasVencido > 0 ? (
                      <span className="text-red-600 font-medium">
                        {item.diasVencido} days
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {item.estado !== "Pagado" && (
                        <Button
                          variant="ghost"
                          className="text-blue-500 h-auto p-0"
                          onClick={() => handleOpenAddPayment(item.id)}
                        >
                          Register Payment
                        </Button>
                      )}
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

      {/* Modal para registrar pago */}
      <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Register Payment</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="invoice">Invoice</Label>
                {selectedInvoice === "GENERAL" ? (
                  <Select
                    value={selectedInvoice === "GENERAL" ? "" : selectedInvoice}
                    onValueChange={setSelectedInvoice}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select invoice" />
                    </SelectTrigger>
                    <SelectContent>
                      {cuentasData
                        .filter((cuenta) => cuenta.estado !== "Pagado")
                        .map((cuenta) => (
                          <SelectItem key={cuenta.id} value={cuenta.id}>
                            {cuenta.documento} - {cuenta.cliente}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id="invoice"
                    value={selectedInvoice || ""}
                    disabled
                    className="bg-gray-50"
                  />
                )}
              </div>
              <div>
                <Label htmlFor="amount">Amount to pay</Label>
                <Input
                  id="amount"
                  type="text"
                  placeholder="0.00"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Payment date</Label>
                <Input
                  id="date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="method">Payment method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger id="method">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="efectivo">Cash</SelectItem>
                    <SelectItem value="transferencia">Bank transfer</SelectItem>
                    <SelectItem value="tarjeta">Credit/debit card</SelectItem>
                    <SelectItem value="cheque">Check</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="note">Note</Label>
              <Input
                id="note"
                type="text"
                placeholder="Add a note"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsAddPaymentOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-green-500 hover:bg-green-600"
              onClick={handleAddPayment}
              disabled={!paymentAmount || !paymentMethod}
            >
              Register payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal para ranking de morosidad */}
      <Dialog open={isClientRankingOpen} onOpenChange={setIsClientRankingOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Client Delinquency Ranking</DialogTitle>
          </DialogHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Average Payment Days</TableHead>
                <TableHead>Overdue Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientesMorosos.map((cliente, index) => (
                <TableRow key={index}>
                  <TableCell>{cliente.cliente}</TableCell>
                  <TableCell>{cliente.pais}</TableCell>
                  <TableCell>{cliente.diasPromedio} days</TableCell>
                  <TableCell>{cliente.montoVencido}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
      </Dialog>
    </div>
  );
}
