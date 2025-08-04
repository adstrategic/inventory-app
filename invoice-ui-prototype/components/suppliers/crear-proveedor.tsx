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
import { useBuscarCiudades } from "./hooks/useSuppliers";
import { Proveedor } from "@/lib/api/proveedores";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "../ui/command";
import { Ciudad } from "@/lib/types/ciudad";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  proveedorAEditar: Proveedor | null;
  setProveedorAEditar: Dispatch<SetStateAction<Proveedor | null>>;
  onEditSubmit: (data: any) => Promise<void>;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

const CrearProveedor = ({
  isDialogOpen,
  setIsDialogOpen,
  proveedorAEditar,
  setProveedorAEditar,
  onEditSubmit,
  onSubmit,
  isLoading,
}: Props) => {
  const baseFormData = {
    MPDescripcion: "",
    MPResponsable: "",
    MPDireccion: "",
    ciudadId: 0,
    MPTelefono: "",
    MPCorreo: "",
    MPNro: "", // <-- string vacío
    MPRetencion: "NO",
  };

  const [formData, setFormData] = useState(baseFormData);
  const [ciudadQuery, setCiudadQuery] = useState("");
  const [selectedCiudad, setSelectedCiudad] = useState<any>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [openCiudades, setOpenCiudades] = useState(false);

  const { data: ciudades = [], isLoading: loadingCiudades } =
    useBuscarCiudades(ciudadQuery);

  useEffect(() => {
    if (proveedorAEditar) {
      setFormData({
        MPDescripcion: proveedorAEditar.MPDescripcion || "",
        MPResponsable: proveedorAEditar.MPResponsable || "",
        MPDireccion: proveedorAEditar.MPDireccion || "",
        ciudadId: proveedorAEditar.Ciudad.id,
        MPTelefono: proveedorAEditar.MPTelefono || "",
        MPCorreo: proveedorAEditar.MPCorreo || "",
        MPNro: proveedorAEditar.MPNro || "", // <-- conversión a string
        MPRetencion: proveedorAEditar.MPRetencion || "NO",
      });
      setCiudadQuery(proveedorAEditar.Ciudad?.nombre || "");
      setSelectedCiudad({
        id: proveedorAEditar.Ciudad?.id,
        label: `${proveedorAEditar.Ciudad.nombre}, ${proveedorAEditar.Ciudad.estado.nombre}, ${proveedorAEditar.Ciudad.estado.pais.nombre}`,
        nombre: proveedorAEditar.Ciudad?.nombre,
      });
    } else {
      setFormData(baseFormData);
      setCiudadQuery("");
      setSelectedCiudad(null);
    }
  }, [proveedorAEditar]);

  const handleSubmit = async () => {
    setError("");
    setFieldErrors({});

    if (proveedorAEditar) {
      try {
        await onEditSubmit(formData);

        // Reset form
        setFormData(baseFormData);
        setProveedorAEditar(null);
        setSelectedCiudad(null);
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
          setError(error.message || "Error al crear proveedor");
        }
      }

      return;
    }

    try {
      await onSubmit(formData);

      // Reset form
      setFormData(baseFormData);
      setSelectedCiudad(null);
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
        setError(error.message || "Error al actualizar proveedor");
      }
    }
  };

  const handleClose = (open: boolean) => {
    setIsDialogOpen(open);

    if (!open) {
      setProveedorAEditar(null);
      setFormData(baseFormData);
      setSelectedCiudad(null);
      setCiudadQuery("");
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

  const handleCiudadSelect = (ciudad: Ciudad) => {
    setSelectedCiudad(ciudad);
    setFormData((prev) => ({ ...prev, ciudadId: ciudad.id }));
    setOpenCiudades(false);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          New Supplier
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>Add New Supplier</DialogTitle>
          <DialogDescription>
            Complete the form to register a new supplier in the system.
          </DialogDescription>
        </DialogHeader>
        <div onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="descripcion"
              type="text"
              required
              value={formData.MPDescripcion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  MPDescripcion: e.target.value,
                }))
              }
              placeholder="Ej: Distribuidora Nacional S.A.S"
              className={getFieldClassName("MPDescripcion")}
            />
            {getFieldErrorMessage("MPDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPDescripcion")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsable">Responsible *</Label>
            <Input
              id="responsable"
              type="text"
              required
              value={formData.MPResponsable}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  MPResponsable: e.target.value,
                }))
              }
              placeholder="Ej: Carlos Rodríguez"
              className={getFieldClassName("MPResponsable")}
            />
            {getFieldErrorMessage("MPResponsable") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPResponsable")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="direccion">Direction *</Label>
            <Input
              id="direccion"
              type="text"
              required
              value={formData.MPDireccion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  MPDireccion: e.target.value,
                }))
              }
              placeholder="Ej: Calle 72 # 15-45"
              className={getFieldClassName("MPDireccion")}
            />
            {getFieldErrorMessage("MPDireccion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPDireccion")}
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
                  {selectedCiudad
                    ? selectedCiudad.label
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
                            selectedCiudad?.id === ciudad.id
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
            <Label htmlFor="telefono">Phone *</Label>
            <Input
              id="telefono"
              type="tel"
              required
              value={formData.MPTelefono}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, MPTelefono: e.target.value }))
              }
              placeholder="Ej: 3011234567"
              className={getFieldClassName("MPTelefono")}
            />
            {getFieldErrorMessage("MPTelefono") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPTelefono")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="retencion">Retention</Label>
            <Select
              value={formData.MPRetencion}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  MPRetencion: value,
                }))
              }
            >
              <SelectTrigger className={getFieldClassName("MPRetencion")}>
                <SelectValue placeholder="Retention applies?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NO">No</SelectItem>
                <SelectItem value="SI">YES</SelectItem>
              </SelectContent>
            </Select>
            {getFieldErrorMessage("MPRetencion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPRetencion")}
              </p>
            )}
          </div>

          <div className="col-span-2 space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.MPCorreo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, MPCorreo: e.target.value }))
              }
              placeholder="correo@ejemplo.com"
              className={getFieldClassName("MPCorreo")}
            />
            {getFieldErrorMessage("MPCorreo") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPCorreo")}
              </p>
            )}
          </div>

          <div className="col-span-2 space-y-2">
            <Label htmlFor="nro">Supplier number</Label>
            <Input
              id="nro"
              type="number"
              required
              value={formData.MPNro}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, MPNro: e.target.value }))
              }
              placeholder="Ej: 103105247896"
              className={getFieldClassName("MPNro")}
            />
            {getFieldErrorMessage("MPNro") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPNro")}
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
    </Dialog>
  );
};

export default CrearProveedor;
