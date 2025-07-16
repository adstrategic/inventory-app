"use client";

import { useState } from "react";
import {
  Building,
  ChevronDown,
  Download,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Trash,
  UserPlus,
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
import {
  useActualizarProveedor,
  useCrearProveedor,
  useEliminarProveedor,
  useProveedores,
} from "@/hooks/useProveedores";
import { useSearchParams } from "next/navigation";
import CrearProveedor from "./crear-proveedor";
import { Proveedor } from "@/lib/api/proveedores";
import { Skeleton } from "./ui/skeleton";

// Datos de ejemplo para proveedores
const proveedores = [
  {
    id: 1,
    nombre: "Frutas del Valle",
    tipo: "Productor",
    pais: "Colombia",
    ciudad: "Cali",
    contacto: "Juan Pérez",
    telefono: "+57 123 456 7890",
    email: "contacto@frutasdelvalle.com",
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "Agrícola Mexicana",
    tipo: "Distribuidor",
    pais: "México",
    ciudad: "Ciudad de México",
    contacto: "María González",
    telefono: "+52 55 1234 5678",
    email: "info@agricolamexicana.mx",
    estado: "Activo",
  },
  {
    id: 3,
    nombre: "Exportadora Frutal",
    tipo: "Exportador",
    pais: "Colombia",
    ciudad: "Medellín",
    contacto: "Carlos Rodríguez",
    telefono: "+57 321 654 9870",
    email: "ventas@exportadorafrutal.co",
    estado: "Inactivo",
  },
];

interface Props {
  initialParams: {
    page: number;
    limit: number;
    search?: string;
  };
}

export function ProveedoresContent() {
  const searchParams = useSearchParams();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [proveedorAEditar, setProveedorAEditar] = useState<Proveedor | null>(
    null
  );

  const currentPage = parseInt(searchParams.get("page") || "1");
  const searchTerm = searchParams.get("search") || "";
  const limit = parseInt(searchParams.get("limit") || "10");

  // Queries y Mutations
  const { data, isLoading, error, isFetching } = useProveedores({
    page: currentPage,
    limit,
    search: searchTerm || undefined,
  });

  const crearMutation = useCrearProveedor();
  const editarMutation = useActualizarProveedor();
  const eliminarMutation = useEliminarProveedor();

  const handleCrearProveedor = async (data: any) => {
    try {
      await crearMutation.mutateAsync(data);
      // React Query automáticamente refrescará la lista
    } catch (error: any) {
      // El error se maneja en el modal
      throw error;
    }
  };

  const handleEliminarProveedor = async (id: string, descripcion: string) => {
    if (!confirm(`¿Eliminar proveedor "${descripcion}"?`)) return;

    try {
      await eliminarMutation.mutateAsync(id);
      // React Query automáticamente actualizará la lista
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleEditarProveedor = async (data: any) => {
    if (proveedorAEditar) {
      try {
        await editarMutation.mutateAsync({ id: proveedorAEditar.id, data });
        setProveedorAEditar(null);
      } catch (error) {
        // Manejo de error
        throw error;
      }
    }
  };

  // Filtrar proveedores según la búsqueda y la pestaña seleccionada
  const filteredProveedores = data?.proveedores.filter((proveedor) => {
    const matchesSearch =
      proveedor.responsable.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.telefono.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.correo.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedTab === "todos") return matchesSearch;
    // if (selectedTab === "activos")
    //   return matchesSearch && proveedor.estado === "Activo";
    // if (selectedTab === "inactivos")
    //   return matchesSearch && proveedor.estado === "Inactivo";

    return matchesSearch;
  });

  // Manejo de errores
  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <h3 className="font-bold">Error al cargar proveedores</h3>
        <p>{error.message}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Suppliers</h1>
          <p className="text-sm text-muted-foreground">
            Manage your fruit and service suppliers
          </p>
        </div>

        <CrearProveedor
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          proveedorAEditar={proveedorAEditar}
          setProveedorAEditar={setProveedorAEditar}
          onEditSubmit={handleEditarProveedor}
          onSubmit={handleCrearProveedor}
          isLoading={crearMutation.isPending || editarMutation.isPending}
        />
      </div>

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
                {/* <TabsTrigger
                  value="activos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Activos
                </TabsTrigger>
                <TabsTrigger
                  value="inactivos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Inactivos
                </TabsTrigger> */}
              </TabsList>
            </div>
            <TabsContent value="todos" className="p-0">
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
                <div className="overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Responsible</TableHead>
                        {/* <TableHead>Tipo</TableHead> */}
                        <TableHead>Description</TableHead>
                        {/* <TableHead>Contacto</TableHead> */}
                        <TableHead>Country</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead className="w-[80px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProveedores?.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No suppliers found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredProveedores?.map((proveedor) => (
                          <TableRow key={proveedor.id}>
                            <TableCell className="font-medium">
                              {proveedor.responsable}
                            </TableCell>
                            {/* <TableCell>{proveedor.tipo}</TableCell> */}
                            <TableCell>{proveedor.descripcion}</TableCell>
                            <TableCell>{proveedor.ciudad.pais}</TableCell>
                            {/* <TableCell>{proveedor.contacto}</TableCell> */}
                            <TableCell>{proveedor.telefono}</TableCell>
                            <TableCell>{proveedor.correo}</TableCell>
                            {/* <TableCell> */}
                            {/* <span
                              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                proveedor.estado === "Activo"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {proveedor.estado}
                            </span> */}
                            {/* </TableCell> */}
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
                                      setProveedorAEditar(proveedor);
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
                                      handleEliminarProveedor(
                                        proveedor.id,
                                        proveedor.descripcion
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
                </div>
              )}
            </TabsContent>
            <TabsContent value="activos" className="p-0">
              {/* El contenido se filtra automáticamente en el código */}
            </TabsContent>
            <TabsContent value="inactivos" className="p-0">
              {/* El contenido se filtra automáticamente en el código */}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Resumen de Proveedores</CardTitle>
            <CardDescription>Distribución por tipo y país</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Por Tipo</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Productor</span>
                    <span className="text-sm font-medium">--</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded"></div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Distribuidor</span>
                    <span className="text-sm font-medium">--</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded"></div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Exportador</span>
                    <span className="text-sm font-medium">--</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded"></div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Por País</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Colombia</span>
                    <span className="text-sm font-medium">--</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded"></div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">México</span>
                    <span className="text-sm font-medium">--</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded"></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>
              Últimas actualizaciones de proveedores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-blue-100 p-2">
                  <Building className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Proveedor actualizado</p>
                  <p className="text-xs text-muted-foreground">
                    Frutas del Valle - Información de contacto
                  </p>
                  <p className="text-xs text-muted-foreground">Hace 2 días</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-full bg-green-100 p-2">
                  <UserPlus className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    Nuevo proveedor agregado
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Agrícola Mexicana
                  </p>
                  <p className="text-xs text-muted-foreground">Hace 5 días</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-full bg-red-100 p-2">
                  <Trash className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Proveedor desactivado</p>
                  <p className="text-xs text-muted-foreground">
                    Exportadora Frutal
                  </p>
                  <p className="text-xs text-muted-foreground">Hace 1 semana</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div> */}
    </div>
  );
}
