"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Filter, ChevronDown, MoreHorizontal, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  useActualizarCliente,
  useBuscarVendedores,
  useClientes,
  useCrearCliente,
  useEliminarCliente,
} from "@/hooks/useClientes";
import CrearCliente from "./crear-cliente";
import { Skeleton } from "./ui/skeleton";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { Cliente } from "@/lib/api/clientes";

export function ClientesContent() {
  const searchParams = useSearchParams();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [clienteAEditar, setClienteAEditar] = useState<Cliente | null>(null);

  const currentPage = parseInt(searchParams.get("page") || "1");
  const searchTerm = searchParams.get("search") || "";
  const limit = parseInt(searchParams.get("limit") || "10");

  const { data, isLoading, error } = useClientes({
    page: currentPage,
    limit,
    search: searchTerm || undefined,
  });

  const crearMutation = useCrearCliente();
  const editarMutation = useActualizarCliente();
  const eliminarMutation = useEliminarCliente();

  const handleCrearCliente = async (data: any) => {
    try {
      await crearMutation.mutateAsync(data);
    } catch (error: any) {
      throw error;
    }
  };

  const handleEditarCliente = async (data: any) => {
    if (clienteAEditar) {
      try {
        await editarMutation.mutateAsync({ id: clienteAEditar.id, data });
        setClienteAEditar(null);
      } catch (error) {
        throw error;
      }
    }
  };

  const handleEliminarCliente = async (id: string, razonSocial: string) => {
    if (!confirm(`¿Eliminar cliente "${razonSocial}"?`)) return;

    try {
      await eliminarMutation.mutateAsync(id);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const filteredClientes = data?.clientes.filter(
    (cliente) =>
      cliente.nombreCliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.correo1.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.correo2.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <h3 className="font-bold">Error al cargar clientes</h3>
        <p>{error.message}</p>
      </div>
    );
  }

  // const [searchTerm, setSearchTerm] = useState("");

  // const clientesActivos = clientes.filter((c) => c.estado === "Activo");
  // const clientesInactivos = clientes.filter((c) => c.estado === "Inactivo");

  // const handleAddCliente = () => {
  //   if (newCliente.nombre && newCliente.tipo && newCliente.contacto) {
  //     const cliente: Cliente = {
  //       id: `CLI${String(clientes.length + 1).padStart(3, "0")}`,
  //       nombre: newCliente.nombre,
  //       tipo: newCliente.tipo,
  //       pais: newCliente.pais,
  //       ciudad: newCliente.ciudad,
  //       contacto: newCliente.contacto,
  //       telefono: newCliente.telefono,
  //       email: newCliente.email,
  //       estado: newCliente.estado,
  //       fechaRegistro: new Date().toISOString().split("T")[0],
  //     };

  //     setClientes([...clientes, cliente]);
  //     setNewCliente({
  //       nombre: "",
  //       tipo: "",
  //       pais: "",
  //       ciudad: "",
  //       contacto: "",
  //       telefono: "",
  //       email: "",
  //       estado: "Activo",
  //       notas: "",
  //     });
  //     setIsDialogOpen(false);
  //   }
  // };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-gray-600 mt-2">
            Manage your client database and contact information
          </p>
        </div>

        <CrearCliente
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          // clienteAEditar={clienteAEditar}
          clienteAEditar={clienteAEditar}
          setClienteAEditar={setClienteAEditar}
          onSubmit={handleCrearCliente}
          onEditSubmit={handleEditarCliente}
        />
      </div>
      {/* Statistics */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clientes.length}</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Clients
            </CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {clientesActivos.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((clientesActivos.length / clientes.length) * 100)}% of
              total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">By Country</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clientes.filter((c) => c.pais === "Colombia").length}CO /{" "}
              {clientes.filter((c) => c.pais === "México").length}MX
            </div>
            <p className="text-xs text-muted-foreground">
              Geographic distribution
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              New This Month
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">2</div>
            <p className="text-xs text-muted-foreground">+100% vs last month</p>
          </CardContent>
        </Card>
      </div> */}

      {/* Search and Filters */}
      <div className="flex gap-4">
        {/* <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button> */}
      </div>

      {/* Client Table */}
      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar proveedores..."
                  className="pl-8 w-[250px] md:w-[300px]"
                  // value={searchTerm}
                  // onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 gap-1">
                    <Filter className="h-3.5 w-3.5" />
                    <span>Filtrar</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Por país</DropdownMenuItem>
                  <DropdownMenuItem>Por tipo</DropdownMenuItem>
                  <DropdownMenuItem>Por estado</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="todos" className="w-full">
            {/* <TabsList>
              <TabsTrigger value="todos">All ({clientes.length})</TabsTrigger>
              <TabsTrigger value="activos">
                Active ({clientesActivos.length})
              </TabsTrigger>
              <TabsTrigger value="inactivos">
                Inactive ({clientesInactivos.length})
              </TabsTrigger>
            </TabsList> */}
            <TabsContent value="todos">
              {isLoading ? (
                <div className="flex items-center space-x-4 p-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex items-center space-x-4">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-4 w-[200px]" />
                    </div>
                  </div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      {/* <TableHead>Type</TableHead> */}
                      <TableHead>Razon Social</TableHead>
                      <TableHead>Country</TableHead>
                      {/* <TableHead>Contact</TableHead> */}
                      <TableHead>Phone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="w-[80px]"></TableHead>
                      {/* <TableHead>Status</TableHead> */}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClientes?.length === 0 ? (
                      <TableRow>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              No clients registered
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredClientes?.map((cliente) => (
                        <TableRow key={cliente.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {cliente.nombreCliente}
                              </div>
                              <div className="text-sm text-gray-500">
                                {cliente.ciudad.nombre}
                              </div>
                            </div>
                          </TableCell>
                          {/* <TableCell>{cliente.tipo}</TableCell> */}
                          <TableCell>{cliente.razonSocial}</TableCell>
                          <TableCell>{cliente.ciudad.pais}</TableCell>
                          {/* <TableCell>{cliente.contacto}</TableCell> */}
                          <TableCell>{cliente.telefono}</TableCell>
                          <TableCell>{cliente.correo1}</TableCell>

                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Open Menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    setClienteAEditar(cliente);
                                    setIsDialogOpen(true);
                                  }}
                                >
                                  Edit
                                </DropdownMenuItem>
                                {/* <DropdownMenuItem>
                                  Ver detalles
                                </DropdownMenuItem> */}
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() =>
                                    handleEliminarCliente(
                                      cliente.id,
                                      cliente.razonSocial
                                    )
                                  }
                                >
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
              )}
            </TabsContent>
            {/* TabsContent for Active and Inactive — same logic, just translated labels */}
            {/* ... */}
          </Tabs>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      {/* <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">New client added</p>
                <p className="text-xs text-gray-500">
                  Distribuidora Azteca - 2 days ago
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Information updated</p>
                <p className="text-xs text-gray-500">
                  Frutas del Valle S.A.S - 1 week ago
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="h-2 w-2 bg-gray-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Client deactivated</p>
                <p className="text-xs text-gray-500">
                  Exportaciones Caribe - 2 weeks ago
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}
