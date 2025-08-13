"use client";

import { useState } from "react";
import { ChevronDown, Filter, MoreVertical, Plus, Search } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function AccountsPayableContent() {
  const [selectedTab, setSelectedTab] = useState("todos");

  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [newPayment, setNewPayment] = useState({
    proveedor: "",
    documento: "",
    fecha: new Date().toISOString().split("T")[0],
    vencimiento: "",
    monto: "",
    descripcion: "",
    categoria: "",
  });

  const [cuentasData, setCuentasData] = useState([
    {
      id: 1,
      proveedor: "Proveedor ABC",
      documento: "FACT-001",
      fecha: "10/03/2024",
      vencimiento: "10/04/2024",
      monto: "USD$1,500.00",
      estado: "Pendiente",
      diasVencido: 0,
    },
    {
      id: 2,
      proveedor: "Servicios XYZ",
      documento: "FACT-002",
      fecha: "05/03/2024",
      vencimiento: "05/04/2024",
      monto: "USD$2,200.00",
      estado: "Vencido",
      diasVencido: 10,
    },
    {
      id: 3,
      proveedor: "Suministros DEF",
      documento: "FACT-003",
      fecha: "15/03/2024",
      vencimiento: "15/04/2024",
      monto: "USD$800.00",
      estado: "Pagado",
      diasVencido: 0,
    },
  ]);

  const handleAddNewPayment = () => {
    if (!newPayment.proveedor || !newPayment.monto || !newPayment.documento) {
      alert("Please complete all required fields");
      return;
    }

    const newId = Math.max(...cuentasData.map((c) => c.id)) + 1;
    const today = new Date();
    const vencimientoDate = new Date(newPayment.vencimiento);
    const diasVencido =
      vencimientoDate < today
        ? Math.floor(
            (today.getTime() - vencimientoDate.getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : 0;
    const nuevaCuenta = {
      id: newId,
      proveedor: newPayment.proveedor,
      documento: newPayment.documento,
      fecha: newPayment.fecha,
      vencimiento: newPayment.vencimiento,
      monto: newPayment.monto.startsWith("USD$")
        ? newPayment.monto
        : `USD$${newPayment.monto}`,
      estado: "Pendiente",
      diasVencido: diasVencido,
    };

    setCuentasData((prevData) => [...prevData, nuevaCuenta]);

    // Reset form
    setNewPayment({
      proveedor: "",
      documento: "",
      fecha: new Date().toISOString().split("T")[0],
      vencimiento: "",
      monto: "",
      descripcion: "",
      categoria: "",
    });

    setIsNewPaymentOpen(false);
    alert("New account payable added successfully");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium">Accounts Payable</h1>
        <Button
          className="bg-green-500 hover:bg-green-600"
          onClick={() => setIsNewPaymentOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Payment
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Total to Pay</div>
          <div className="text-2xl font-bold text-red-600">--</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Overdue</div>
          <div className="text-2xl font-bold text-red-800">--</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Due Soon (30 days)</div>
          <div className="text-2xl font-bold text-yellow-600">--</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Paid this month</div>
          <div className="text-2xl font-bold text-green-600">--</div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="w-full"
      >
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger
            value="todos"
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
            value="vencidos"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Overdue
          </TabsTrigger>
          <TabsTrigger
            value="pagados"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
          >
            Paid
          </TabsTrigger>
        </TabsList>

        {/* Filters and Search */}
        <div className="flex justify-between items-center mt-6 mb-4">
          <div className="flex gap-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                className="pl-10"
                placeholder="Search supplier or document..."
              />
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">All statuses</SelectItem>
                <SelectItem value="pendiente">Pending</SelectItem>
                <SelectItem value="vencido">Overdue</SelectItem>
                <SelectItem value="pagado">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            More filters
          </Button>
        </div>

        {/* Table */}
        <div className="border rounded-md bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-medium">
                  Supplier <ChevronDown className="inline h-4 w-4" />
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
                  Amount <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">
                  Status <ChevronDown className="inline h-4 w-4" />
                </TableHead>
                <TableHead className="font-medium">Days Overdue</TableHead>
                <TableHead className="font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuentasData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.proveedor}
                  </TableCell>
                  <TableCell>{item.documento}</TableCell>
                  <TableCell>{item.fecha}</TableCell>
                  <TableCell>{item.vencimiento}</TableCell>
                  <TableCell className="font-medium">{item.monto}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        item.estado === "Pagado"
                          ? "bg-green-100 text-green-800"
                          : item.estado === "Vencido"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {item.estado === "Pagado"
                        ? "Paid"
                        : item.estado === "Vencido"
                        ? "Overdue"
                        : "Pending"}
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
                      <Button
                        variant="ghost"
                        className="text-blue-500 h-auto p-0"
                      >
                        Pay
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

      {/* Modal for new payment */}
      <Dialog open={isNewPaymentOpen} onOpenChange={setIsNewPaymentOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Account Payable</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="proveedor">Supplier *</Label>
                <Input
                  id="proveedor"
                  value={newPayment.proveedor}
                  onChange={(e) =>
                    setNewPayment({ ...newPayment, proveedor: e.target.value })
                  }
                  placeholder="Supplier name"
                />
              </div>
              <div>
                <Label htmlFor="documento">Document *</Label>
                <Input
                  id="documento"
                  value={newPayment.documento}
                  onChange={(e) =>
                    setNewPayment({ ...newPayment, documento: e.target.value })
                  }
                  placeholder="Invoice number"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fecha">Date</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={newPayment.fecha}
                  onChange={(e) =>
                    setNewPayment({ ...newPayment, fecha: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="vencimiento">Due Date</Label>
                <Input
                  id="vencimiento"
                  type="date"
                  value={newPayment.vencimiento}
                  onChange={(e) =>
                    setNewPayment({
                      ...newPayment,
                      vencimiento: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="monto">Amount *</Label>
                <Input
                  id="monto"
                  type="text"
                  value={newPayment.monto}
                  onChange={(e) =>
                    setNewPayment({ ...newPayment, monto: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="categoria">Category</Label>
                <Select
                  value={newPayment.categoria}
                  onValueChange={(value) =>
                    setNewPayment({ ...newPayment, categoria: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="servicios">Services</SelectItem>
                    <SelectItem value="suministros">Supplies</SelectItem>
                    <SelectItem value="transporte">Transport</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="otros">Others</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="descripcion">Description</Label>
              <Input
                id="descripcion"
                value={newPayment.descripcion}
                onChange={(e) =>
                  setNewPayment({ ...newPayment, descripcion: e.target.value })
                }
                placeholder="Payment description"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsNewPaymentOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-green-500 hover:bg-green-600"
              onClick={handleAddNewPayment}
              disabled={
                !newPayment.proveedor ||
                !newPayment.monto ||
                !newPayment.documento
              }
            >
              Add Account Payable
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
