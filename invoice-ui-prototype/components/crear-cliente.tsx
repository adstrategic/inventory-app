import { useState, useEffect, SetStateAction, Dispatch } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  MoreHorizontal,
  Users,
  CreditCard,
  TrendingUp,
  UserCheck,
  UserX,
  Check,
  ChevronsUpDown,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useClientes,
  useCrearCliente,
  useActualizarCliente,
  useEliminarCliente,
  useBuscarCiudades,
  useBuscarVendedores,
} from "@/hooks/useClientes";
import {
  clientesUtils,
  type Cliente,
  type Ciudad,
  type Vendedor,
} from "@/lib/api/clientes";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  clienteAEditar: Cliente | null;
  setClienteAEditar: Dispatch<SetStateAction<Cliente | null>>;
  //   onClose: () => void;
  onEditSubmit: (data: any) => Promise<void>;
  onSubmit: (data: any) => Promise<void>;
  //   isLoading: boolean;
}

const CrearCliente = ({
  isDialogOpen,
  setIsDialogOpen,
  onSubmit,
  clienteAEditar,
  setClienteAEditar,
  onEditSubmit,
}: //   proveedorAEditar,
//   setProveedorAEditar,
//   onEditSubmit,
//   onSubmit,
//   isLoading,
Props) => {
  const [ciudadQuery, setCiudadQuery] = useState("");
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState<Ciudad | null>(
    null
  );
  const [vendedorSeleccionado, setVendedorSeleccionado] =
    useState<Vendedor | null>(null);
  const [openCiudades, setOpenCiudades] = useState(false);
  const [openVendedores, setOpenVendedores] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { data: ciudades, isLoading: loadingCiudades } =
    useBuscarCiudades(ciudadQuery);
  const { data: vendedores, isLoading: loadingVendedores } =
    useBuscarVendedores();

  const baseFormData = {
    nitCedula: "",
    razonSocial: "",
    nombreCliente: "",
    direccion: "",
    ciudadId: 0,
    telefono: "",
    correo1: "",
    correo2: "",
    diasParaVencerFactura: 30,
    recordatorioPostVencido: 5,
    cupoAutorizado: 0,
    vendedorId: undefined as number | undefined,
  };

  const [formData, setFormData] = useState(baseFormData);

  useEffect(() => {
    if (clienteAEditar) {
      setFormData({
        nitCedula: clienteAEditar.nitCedula,
        razonSocial: clienteAEditar.razonSocial,
        nombreCliente: clienteAEditar.nombreCliente,
        direccion: clienteAEditar.direccion,
        ciudadId: clienteAEditar.ciudad.id,
        telefono: clienteAEditar.telefono,
        correo1: clienteAEditar.correo1,
        correo2: clienteAEditar.correo2,
        diasParaVencerFactura: clienteAEditar.diasParaVencerFactura,
        recordatorioPostVencido: clienteAEditar.recordatorioPostVencido,
        cupoAutorizado: clienteAEditar.cupoAutorizado,
        vendedorId: clienteAEditar.vendedor?.id,
      });
      setCiudadQuery(clienteAEditar.ciudad?.nombre || "");
      setCiudadSeleccionada(
        clienteAEditar.ciudad
          ? {
              id: clienteAEditar.ciudad.id,
              label: `${clienteAEditar.ciudad.nombre}, ${clienteAEditar.ciudad.estado}, ${clienteAEditar.ciudad.pais}`,
              nombre: clienteAEditar.ciudad.nombre,
              estado: clienteAEditar.ciudad.estado,
              pais: clienteAEditar.ciudad.pais,
            }
          : null
      );
    } else {
      setFormData(baseFormData);
      setCiudadQuery("");
      setCiudadSeleccionada(null);
    }
  }, [clienteAEditar]);

  const handleSubmit = async () => {
    // e.preventDefault();
    setError("");

    if (clienteAEditar) {
      try {
        await onEditSubmit(formData);

        // Reset form
        setFormData(baseFormData);
        setClienteAEditar(null);
        setCiudadSeleccionada(null);
        setCiudadQuery("");
        setIsDialogOpen(false);
      } catch (error: any) {
        // Manejar errores de validación específicos
        if (
          error.message &&
          typeof error.message === "object" &&
          error.message.details
        ) {
          const validationErrors: Record<string, string> = {};
          error.message.details.forEach((detail: any) => {
            if (detail.path && detail.message) {
              validationErrors[detail.path[0]] = detail.message;
            }
          });
          setFieldErrors(validationErrors);
        } else {
          setError(error.message || "Error al actualizar cliente");
        }
      }

      return;
    }

    try {
      await onSubmit(formData);

      // Reset form
      setFormData(baseFormData);
      setCiudadSeleccionada(null);
      setCiudadQuery("");
      setIsDialogOpen(false);
    } catch (error: any) {
      if (
        error.message &&
        typeof error.message === "object" &&
        error.message.details
      ) {
        const validationErrors: Record<string, string> = {};
        error.message.details.forEach((detail: any) => {
          if (detail.path && detail.message) {
            validationErrors[detail.path[0]] = detail.message;
          }
        });
        setFieldErrors(validationErrors);
      } else {
        setError(error.message || "Error al actualizar cliente");
      }
    }
  };

  const getFieldClassName = (fieldName: string) => {
    return (
      fieldErrors[fieldName] && `border-red-500 focus-visible:ring-red-500`
    );
  };

  // Función helper para mostrar mensaje de error del campo
  const getFieldErrorMessage = (fieldName: string) => {
    return fieldErrors[fieldName];
  };

  const handleClose = (open: boolean) => {
    setIsDialogOpen(open);

    if (!open) {
      setClienteAEditar(null);
      setFormData(baseFormData);
      setCiudadSeleccionada(null);
      setCiudadQuery("");
      setFieldErrors({});
      setError("");
    }
  };

  const handleCiudadSelect = (ciudad: Ciudad) => {
    setCiudadSeleccionada(ciudad);
    setFormData((prev) => ({ ...prev, ciudadId: ciudad.id }));
    setOpenCiudades(false);
  };

  const handleVendedorSelect = (vendedor: Vendedor | null) => {
    setVendedorSeleccionado(vendedor);
    setFormData((prev) => ({ ...prev, vendedorId: vendedor?.id }));
    setOpenVendedores(false);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" />
          New Client
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
          <DialogDescription>
            Fill in the new client's information
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nitCedula">NIT/Cédula *</Label>
            <Input
              id="nitCedula"
              value={formData.nitCedula}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, nitCedula: e.target.value }))
              }
              placeholder="123456789"
              required
              className={getFieldClassName("nitCedula")}
            />
            {getFieldErrorMessage("nitCedula") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nitCedula")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono *</Label>
            <Input
              id="telefono"
              value={formData.telefono}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, telefono: e.target.value }))
              }
              placeholder="3001234567"
              required
              className={getFieldClassName("telefono")}
            />
            {getFieldErrorMessage("telefono") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("telefono")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="razonSocial">Razón Social *</Label>
            <Input
              id="razonSocial"
              value={formData.razonSocial}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  razonSocial: e.target.value,
                }))
              }
              placeholder="Empresa S.A.S."
              required
              className={getFieldClassName("razonSocial")}
            />
            {getFieldErrorMessage("razonSocial") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("razonSocial")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="nombreCliente">Nombre del Cliente *</Label>
            <Input
              id="nombreCliente"
              value={formData.nombreCliente}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  nombreCliente: e.target.value,
                }))
              }
              placeholder="Juan Pérez"
              required
              className={getFieldClassName("nombreCliente")}
            />
            {getFieldErrorMessage("nombreCliente") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nombreCliente")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="direccion">Dirección *</Label>
            <Input
              id="direccion"
              value={formData.direccion}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, direccion: e.target.value }))
              }
              placeholder="Calle 123 #45-67"
              required
              className={getFieldClassName("direccion")}
            />
            {getFieldErrorMessage("direccion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("direccion")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="correo1">Email Principal *</Label>
            <Input
              id="correo1"
              type="email"
              value={formData.correo1}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, correo1: e.target.value }))
              }
              placeholder="cliente@empresa.com"
              required
              className={getFieldClassName("correo1")}
            />
            {getFieldErrorMessage("correo1") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("correo1")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="correo2">Email Secundario</Label>
            <Input
              id="correo2"
              type="email"
              value={formData.correo2}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, correo2: e.target.value }))
              }
              placeholder="contacto@empresa.com"
              required
              className={getFieldClassName("correo2")}
            />
            {getFieldErrorMessage("correo2") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("correo2")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Ciudad *</Label>
            <Popover open={openCiudades} onOpenChange={setOpenCiudades}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openCiudades}
                  className={`w-full text-wrap h-auto justify-between ${
                    fieldErrors["ciudadId"] ? "border-red-500" : ""
                  }`}
                  type="button"
                >
                  {ciudadSeleccionada
                    ? ciudadSeleccionada.label
                    : "Seleccionar ciudad..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput
                    placeholder="Buscar ciudad..."
                    value={ciudadQuery}
                    onValueChange={setCiudadQuery}
                  />
                  <CommandEmpty>
                    {loadingCiudades
                      ? "Cargando..."
                      : "No se encontraron ciudades"}
                  </CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {ciudades?.map((ciudad) => (
                      <CommandItem
                        key={ciudad.id}
                        value={ciudad.label}
                        onSelect={() => handleCiudadSelect(ciudad)}
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            ciudadSeleccionada?.id === ciudad.id
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                        />
                        {ciudad.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {getFieldErrorMessage("ciudadId") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("ciudadId") || "Selecciona una ciudad"}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Vendedor (Opcional)</Label>
            <Popover open={openVendedores} onOpenChange={setOpenVendedores}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openVendedores}
                  className={`w-full justify-between ${
                    fieldErrors["vendedorId"] ? "border-red-500" : ""
                  }`}
                  type="button"
                >
                  {vendedorSeleccionado
                    ? vendedorSeleccionado.label
                    : "Seleccionar vendedor..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Buscar vendedor..." />
                  {loadingVendedores ? (
                    <CommandEmpty>Cargando vendedores...</CommandEmpty>
                  ) : !vendedores || vendedores.length === 0 ? (
                    <CommandEmpty>
                      <div className="flex flex-col items-center py-6 text-center">
                        <UserX className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          No hay vendedores registrados
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Contacta al administrador para agregar vendedores
                        </p>
                      </div>
                    </CommandEmpty>
                  ) : (
                    <CommandGroup className="max-h-64 overflow-auto">
                      {/* Opción para sin vendedor */}
                      <CommandItem
                        value="sin-vendedor"
                        onSelect={() => handleVendedorSelect(null)}
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            !vendedorSeleccionado ? "opacity-100" : "opacity-0"
                          }`}
                        />
                        <div className="flex items-center">
                          <UserX className="mr-2 h-4 w-4 text-muted-foreground" />
                          Sin vendedor asignado
                        </div>
                      </CommandItem>

                      <CommandSeparator />

                      {vendedores.map((vendedor) => (
                        <CommandItem
                          key={vendedor.id}
                          value={vendedor.label}
                          onSelect={() => handleVendedorSelect(vendedor)}
                        >
                          <Check
                            className={`mr-2 h-4 w-4 ${
                              vendedorSeleccionado?.id === vendedor.id
                                ? "opacity-100"
                                : "opacity-0"
                            }`}
                          />
                          <div className="flex flex-col">
                            <span>{vendedor.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {vendedor.correo}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </Command>
              </PopoverContent>
            </Popover>
            {getFieldErrorMessage("vendedorId") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("vendedorId")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="diasParaVencerFactura">Días Vencimiento</Label>
            <Input
              id="diasParaVencerFactura"
              type="number"
              min="0"
              max="99"
              value={formData.diasParaVencerFactura}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  diasParaVencerFactura: parseInt(e.target.value) || 30,
                }))
              }
              className={getFieldClassName("diasParaVencerFactura")}
            />
            {getFieldErrorMessage("diasParaVencerFactura") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("diasParaVencerFactura")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="recordatorioPostVencido">Recordatorio (días)</Label>
            <Input
              id="recordatorioPostVencido"
              type="number"
              min="0"
              max="99"
              value={formData.recordatorioPostVencido}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  recordatorioPostVencido: parseInt(e.target.value) || 5,
                }))
              }
              className={getFieldClassName("recordatorioPostVencido")}
            />
            {getFieldErrorMessage("recordatorioPostVencido") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("recordatorioPostVencido")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="cupoAutorizado">Cupo Autorizado</Label>
            <Input
              id="cupoAutorizado"
              type="number"
              min="0"
              value={formData.cupoAutorizado}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  cupoAutorizado: parseInt(e.target.value) || 0,
                }))
              }
              placeholder="0"
              className={getFieldClassName("cupoAutorizado")}
            />
            {getFieldErrorMessage("cupoAutorizado") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("cupoAutorizado")}
              </p>
            )}
          </div>

          {error && (
            <div className="col-span-2 space-y-2">
              <p className="text-red-500">{error}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-green-600 hover:bg-green-700"
          >
            Save Client
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrearCliente;
