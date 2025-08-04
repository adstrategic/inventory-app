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
import { CrearProductoData, Producto } from "@/lib/api/productos";
import CrearGrupoDialog from "./groups/create-group";
import { useGroups } from "@/hooks/useGroups";
import { useUnidades } from "@/hooks/useUnidades";
import CrearUnidadDialog from "./units/create-unit";
import {
  Ciudad,
  CrearCiudadData,
  CrearEstadoData,
  Estado,
} from "@/lib/api/geography";
import { useCrearEstado, useEstados, usePaises } from "@/hooks/useGeography";
import CrearPaisDialog from "./crear-pais";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  estadoAEditar?: Estado | null;
  setEstadoAEditar?: Dispatch<SetStateAction<Estado | null>>;
  //   onClose: () => void;
  onEditSubmit?: (data: any) => Promise<void>;
  onSubmit?: (data: any) => Promise<void>;
  isLoading?: boolean;
}

const CrearEstado = ({
  isDialogOpen,
  setIsDialogOpen,
  estadoAEditar,
  setEstadoAEditar,
  onEditSubmit,
  onSubmit,
  isLoading,
}: Props) => {
  const baseFormData: CrearEstadoData = {
    nombre: "",
    paisId: 0,
  };

  const [formData, setFormData] = useState(baseFormData);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // const [grupos, setGrupos] = useState<any[]>([]);
  const [paisQuery, setPaisQuery] = useState("");
  const [selectedPais, setSelectedPais] = useState<any>(null);
  const [openPaises, setOpenPaises] = useState(false);
  const [showCrearPais, setShowCrearPais] = useState(false);

  const {
    data: paisesResponse,
    isLoading: isPaisesLoading,
    error: paisesError,
    isFetching,
  } = usePaises({
    search: paisQuery.length > 0 ? paisQuery : undefined,
  });

  const paises = paisesResponse || [];

  const crearEstadoMutation = useCrearEstado();

  useEffect(() => {
    if (estadoAEditar) {
      setFormData({
        nombre: estadoAEditar.nombre,
        paisId: estadoAEditar.pais.id,
      });
    } else {
      setFormData(baseFormData);
    }
  }, [estadoAEditar]);

  const handleSubmit = async () => {
    // e.preventDefault();
    setError("");

    if (estadoAEditar) {
      try {
        await onEditSubmit?.(formData);

        // Reset form
        setFormData(baseFormData);
        setEstadoAEditar?.(null);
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
      await crearEstadoMutation.mutateAsync(formData);
      onSubmit?.(formData);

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
      setEstadoAEditar?.(null);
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

  // Manejar selección de pais
  const handlePaisSelect = (pais: any) => {
    setSelectedPais(pais);
    setFormData((prev) => ({ ...prev, paisId: pais.id }));
    setOpenPaises(false);
  };

  // Elimina el manejo de ciudad y cualquier campo que no sea del producto en el formulario y en el estado.

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          New State
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>Add New State</DialogTitle>
          <DialogDescription>
            Complete the form to register a new state in the system.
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
              placeholder="Ej: Estado XYZ"
              className={getFieldClassName("nombre")}
            />
            {getFieldErrorMessage("nombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nombre")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="paisId">Pais *</Label>
            <Popover open={openPaises} onOpenChange={setOpenPaises}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openPaises}
                  className={`w-full text-wrap h-auto justify-between ${
                    fieldErrors["paisId"] ? "border-red-500" : ""
                  }`}
                  type="button"
                >
                  {selectedPais
                    ? `${selectedPais.nombre}`
                    : "Seleccionar pais..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput
                    placeholder="Buscar pais..."
                    value={paisQuery}
                    onValueChange={setPaisQuery}
                  />
                  <CommandEmpty>
                    {isFetching ? (
                      "Cargando..."
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-4">
                        <p>No se encontraron paises</p>
                        <Button
                          size="sm"
                          onClick={() => {
                            setShowCrearPais(true);
                            setOpenPaises(false);
                          }}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Agregar Pais
                        </Button>
                      </div>
                    )}
                  </CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {paises?.map((pais) => (
                      <CommandItem
                        key={pais.id}
                        value={`${pais.nombre}`}
                        onSelect={() => handlePaisSelect(pais)}
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            selectedPais?.id === pais.id
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                        />
                        {pais.nombre}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {getFieldErrorMessage("paisId") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("paisId")}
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
            Save state
          </Button>
        </DialogFooter>
      </DialogContent>

      <CrearPaisDialog
        isDialogOpen={showCrearPais}
        setIsDialogOpen={setShowCrearPais}
        paisAEditar={null}
        setPaisAEditar={() => {}}
        onPaisCreated={() => {}}
        onPaisUpdated={() => {}}
      />
    </Dialog>
  );
};

export default CrearEstado;
