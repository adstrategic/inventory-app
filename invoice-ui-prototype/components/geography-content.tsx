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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSearchParams } from "next/navigation";
import { Skeleton } from "./ui/skeleton";
import CrearCiudad from "./crear-ciudad";
import { Ciudad } from "@/lib/api/geography";
import {
  useActualizarCiudad,
  useEliminarCiudad,
  useCiudades,
  useCrearCiudad,
} from "@/hooks/useGeography";

export function GeographyContent() {
  const searchParams = useSearchParams();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [ciudadAEditar, setCiudadAEditar] = useState<Ciudad | null>(null);

  const currentPage = parseInt(searchParams.get("page") || "1");
  const searchTerm = searchParams.get("search") || "";
  const limit = parseInt(searchParams.get("limit") || "10");

  // Queries y Mutations
  const { data, isLoading, error, isFetching } = useCiudades({
    page: currentPage,
    limit,
    search: searchTerm || undefined,
  });

  const crearMutation = useCrearCiudad();
  const editarMutation = useActualizarCiudad();
  const eliminarMutation = useEliminarCiudad();

  const handleCrearCiudad = async (data: any) => {
    try {
      await crearMutation.mutateAsync(data);
      // React Query automáticamente refrescará la lista
    } catch (error: any) {
      // El error se maneja en el modal
      throw error;
    }
  };

  //     const handleEliminarProducto = async (id: number, descripcion: string) => {
  //       if (!confirm(`¿Eliminar proveedor "${descripcion}"?`)) return;

  //       try {
  //         await eliminarMutation.mutateAsync(id);
  //         // React Query automáticamente actualizará la lista
  //       } catch (error: any) {
  //         alert(`Error: ${error.message}`);
  //       }
  //     };

  const handleEditarCiudad = async (data: any) => {
    if (ciudadAEditar) {
      try {
        await editarMutation.mutateAsync({ id: ciudadAEditar.id, data });
        setCiudadAEditar(null);
      } catch (error) {
        // Manejo de error
        throw error;
      }
    }
  };

  // Filtrar proveedores según la búsqueda y la pestaña seleccionada
  const filteredCiudad = data?.data.filter((ciudad) => {
    const matchesSearch = ciudad.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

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
          <h1 className="text-2xl font-bold">Geography</h1>
          <p className="text-sm text-muted-foreground">
            Manage your ACTIVE countries, states and cities
          </p>
        </div>

        <CrearCiudad
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          ciudadAEditar={ciudadAEditar}
          setCiudadAEditar={setCiudadAEditar}
          onEditSubmit={handleEditarCiudad}
          onSubmit={handleCrearCiudad}
          isLoading={crearMutation.isPending}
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
                        <TableHead>Nombre</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>País</TableHead>
                        <TableHead className="w-[80px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCiudad?.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No products found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredCiudad?.map((ciudad) => (
                          <TableRow key={ciudad.id}>
                            <TableCell className="font-medium">
                              {ciudad.nombre}
                            </TableCell>
                            {/* <TableCell>{proveedor.tipo}</TableCell> */}
                            <TableCell>{ciudad.estado.nombre}</TableCell>
                            <TableCell>
                              {/* {proveedor.Ciudad.estado.pais.nombre} */}
                              {ciudad.estado.pais.nombre}
                            </TableCell>
                            {/* <TableCell>{proveedor.contacto}</TableCell> */}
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
                                  {ciudad.fromOrganization ? (
                                    <>
                                      <DropdownMenuItem className="text-green-700">
                                        Ver detalles
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => {
                                          setCiudadAEditar(ciudad);
                                          setIsDialogOpen(true);
                                        }}
                                        disabled={!ciudad.fromOrganization}
                                      >
                                        Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-red-600"
                                        // onClick={() =>
                                        //   handleEliminarCiudad(
                                        //     ciudad.id,
                                        //     ciudad.CKDescripcion
                                        //   )
                                        // }
                                      >
                                        Delete
                                      </DropdownMenuItem>
                                    </>
                                  ) : (
                                    <DropdownMenuItem className="text-green-700">
                                      Ver detalles
                                    </DropdownMenuItem>
                                  )}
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
