import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SetStateAction, Dispatch, useState, useEffect } from "react";
import { useBuscarCiudades } from "@/hooks/useProveedores";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "./ui/command";
import { Ciudad, CrearCiudadData, Estado } from "@/lib/api/geography";
import { useEstados } from "@/hooks/useGeography";
import CrearEstado from "./crear-estado";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  ciudadAEditar: Ciudad | null;
  setCiudadAEditar: Dispatch<SetStateAction<Ciudad | null>>;
  //   onClose: () => void;
  onEditSubmit: (data: any) => Promise<void>;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

const CrearCiudad = ({
  isDialogOpen,
  setIsDialogOpen,
  ciudadAEditar,
  setCiudadAEditar,
  onEditSubmit,
  onSubmit,
  isLoading,
}: Props) => {
  const baseFormData: CrearCiudadData = {
    nombre: "",
    estadoId: 0,
  };

  const [formData, setFormData] = useState(baseFormData);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [estadoQuery, setEstadoQuery] = useState("");
  const [selectedEstado, setSelectedEstado] = useState<Estado | null>(null);
  const [openEstados, setOpenEstados] = useState(false);
  const [showCrearEstado, setShowCrearEstado] = useState(false);

  const {
    data: estadosResponse,
    isLoading: isEstadosLoading,
    error: estadosError,
    isFetching,
  } = useEstados({
    search: estadoQuery.length > 0 ? estadoQuery : undefined,
  });

  const estados = estadosResponse || [];

  useEffect(() => {
    if (ciudadAEditar) {
      setFormData({
        nombre: ciudadAEditar.nombre,
        estadoId: ciudadAEditar.estadoId,
      });
    } else {
      setFormData(baseFormData);
    }
  }, [ciudadAEditar]);

  const handleSubmit = async () => {
    // e.preventDefault();
    setError("");

    if (ciudadAEditar) {
      try {
        await onEditSubmit(formData);

        // Reset form
        setFormData(baseFormData);
        setCiudadAEditar(null);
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
          setError(error.message || "Error al crear proveedor");
        }
      }

      return;
    }

    try {
      await onSubmit(formData);

      // Reset form
      setFormData(baseFormData);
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
        setError(error.message || "Error al actualizar proveedor");
      }
    }
  };

  const handleClose = (open: boolean) => {
    setIsDialogOpen(open);

    if (!open) {
      setCiudadAEditar(null);
      setFormData(baseFormData);
      setFieldErrors({});
      setError("");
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

  // Manejar selección de unidad
  const handleEstadoSelect = (estado: any) => {
    setSelectedEstado(estado);
    setFormData((prev) => ({ ...prev, estadoId: estado.id }));
    setOpenEstados(false);
  };

  // Elimina el manejo de ciudad y cualquier campo que no sea del producto en el formulario y en el estado.

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          New City
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>Add New City</DialogTitle>
          <DialogDescription>
            Complete the form to register a new city in the system.
          </DialogDescription>
        </DialogHeader>
        <div onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre *</Label>
            <Input
              id="nombre"
              type="text"
              required
              value={formData.nombre}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  nombre: e.target.value,
                }))
              }
              placeholder="Ej: Producto XYZ"
              className={getFieldClassName("nombre")}
            />
            {getFieldErrorMessage("nombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nombre")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="estadoId">Estado *</Label>
            <Popover open={openEstados} onOpenChange={setOpenEstados}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openEstados}
                  className={`w-full text-wrap h-auto justify-between ${
                    fieldErrors["estadoId"] ? "border-red-500" : ""
                  }`}
                  type="button"
                >
                  {selectedEstado
                    ? `${selectedEstado.nombre} - ${selectedEstado.pais.nombre}`
                    : "Seleccionar estado..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput
                    placeholder="Buscar estado..."
                    value={estadoQuery}
                    onValueChange={setEstadoQuery}
                  />
                  <CommandEmpty>
                    {isFetching ? (
                      "Cargando..."
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-4">
                        <p>No se encontraron estados</p>
                        <Button
                          size="sm"
                          onClick={() => {
                            setShowCrearEstado(true);
                            setOpenEstados(false);
                          }}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Agregar Estado
                        </Button>
                      </div>
                    )}
                  </CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {estados?.map((estado) => (
                      <CommandItem
                        key={estado.id}
                        value={`${estado.nombre}, ${estado.pais.nombre}`}
                        onSelect={() => handleEstadoSelect(estado)}
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            selectedEstado?.id === estado.id
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                        />
                        {estado.nombre}, {estado.pais.nombre}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {getFieldErrorMessage("estadoId") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("estadoId")}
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
            Cancelar
          </Button>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={handleSubmit}
          >
            Save supplier
          </Button>
        </DialogFooter>
      </DialogContent>

      <CrearEstado
        isDialogOpen={showCrearEstado}
        setIsDialogOpen={setShowCrearEstado}
        // onClose={() => setShowCrearGrupo(false)}
        // onGrupoCreated={handleGrupoCreated}
      />
    </Dialog>
  );
};

export default CrearCiudad;
