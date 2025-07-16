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
import { Ciudad, Proveedor } from "@/lib/api/proveedores";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "./ui/command";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  proveedorAEditar: Proveedor | null;
  setProveedorAEditar: Dispatch<SetStateAction<Proveedor | null>>;
  //   onClose: () => void;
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
    descripcion: "",
    responsable: "",
    direccion: "",
    ciudadId: 0,
    telefono: "",
    correo: "",
    nro: "",
    retencion: "NO",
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
        descripcion: proveedorAEditar.descripcion || "",
        responsable: proveedorAEditar.responsable || "",
        direccion: proveedorAEditar.direccion || "",
        ciudadId: proveedorAEditar.ciudad.id,
        telefono: proveedorAEditar.telefono || "",
        correo: proveedorAEditar.correo || "",
        nro: String(proveedorAEditar.nro),
        retencion: proveedorAEditar.retencion || "NO",
      });
      setCiudadQuery(proveedorAEditar.ciudad?.nombre || "");
      setSelectedCiudad({
        id: proveedorAEditar.ciudad?.id,
        label: `${proveedorAEditar.ciudad.nombre}, ${proveedorAEditar.ciudad.estado}, ${proveedorAEditar.ciudad.pais}`,
        nombre: proveedorAEditar.ciudad?.nombre,
      });
    } else {
      setFormData(baseFormData);
      setCiudadQuery("");
      setSelectedCiudad(null);
    }
  }, [proveedorAEditar]);

  const handleSubmit = async () => {
    // e.preventDefault();
    setError("");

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
            {/* <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción *
              </label>
              <input
                type="text"
                required
                value={formData.descripcion}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    descripcion: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ej: Distribuidora Nacional S.A.S"
              /> */}

            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="descripcion"
              type="text"
              required
              value={formData.descripcion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  descripcion: e.target.value,
                }))
              }
              placeholder="Ej: Distribuidora Nacional S.A.S"
              className={getFieldClassName("descripcion")}
            />
            {getFieldErrorMessage("descripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("descripcion")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            {/* <label className="block text-sm font-medium text-gray-700 mb-1">
                Responsable *
              </label>
              <input
                type="text"
                required
                value={formData.responsable}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    responsable: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ej: Carlos Rodríguez"
              /> */}

            <Label htmlFor="responsable">Responsible *</Label>
            <Input
              id="responsable"
              type="text"
              required
              value={formData.responsable}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  responsable: e.target.value,
                }))
              }
              placeholder="Ej: Carlos Rodríguez"
              className={getFieldClassName("responsable")}
            />
            {getFieldErrorMessage("responsable") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("responsable")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="direccion">Direction *</Label>
            <Input
              id="direccion"
              type="text"
              required
              value={formData.direccion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  direccion: e.target.value,
                }))
              }
              placeholder="Ej: Calle 72 # 15-45"
              className={getFieldClassName("direccion")}
            />
            {getFieldErrorMessage("direccion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("direccion")}
              </p>
            )}

            {/* <Label htmlFor="pais">País</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar país" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="colombia">Colombia</SelectItem>
                  <SelectItem value="mexico">México</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select> */}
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

            {/* <Label className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </Label>
            <div className="relative">
              <Input
                type="text"
                required
                value={ciudadQuery}
                onChange={(e) => {
                  setCiudadQuery(e.target.value);
                  setSelectedCiudad(null);
                }}
                placeholder="Buscar ciudad..."
                className={getFieldClassName("ciudadId")}
              />

              {ciudades.length > 0 && !selectedCiudad && (
                <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg mt-1 max-h-40 overflow-y-auto">
                  {ciudades.map((ciudad) => (
                    <button
                      key={ciudad.id}
                      type="button"
                      onClick={() => handleCiudadSelect(ciudad)}
                      className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                    >
                      {ciudad.label}
                    </button>
                  ))}
                </div>
              )}

              {selectedCiudad && (
                <div className="mt-1 text-sm text-green-600">
                  ✓ {selectedCiudad.label}
                </div>
              )}

              {getFieldErrorMessage("ciudadId") && (
                <p className="text-sm text-red-600 mt-1">
                  {getFieldErrorMessage("ciudadId")}
                </p>
              )}
            </div> */}
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefono">Phone *</Label>
            <Input
              id="telefono"
              type="tel"
              required
              value={formData.telefono}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, telefono: e.target.value }))
              }
              placeholder="Ej: 3011234567"
              className={getFieldClassName("telefono")}
            />
            {getFieldErrorMessage("telefono") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("telefono")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="retencion">Retention</Label>
            <Select
              value={formData.retencion}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  retencion: value,
                }))
              }
            >
              <SelectTrigger className={getFieldClassName("retencion")}>
                <SelectValue placeholder="Retention applies?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NO">No</SelectItem>
                <SelectItem value="SI">YES</SelectItem>
              </SelectContent>
            </Select>
            {getFieldErrorMessage("retencion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("retencion")}
              </p>
            )}
          </div>

          <div className="col-span-2 space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.correo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, correo: e.target.value }))
              }
              placeholder="correo@ejemplo.com"
              className={getFieldClassName("correo")}
            />
            {getFieldErrorMessage("correo") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("correo")}
              </p>
            )}
          </div>

          <div className="col-span-2 space-y-2">
            <Label htmlFor="nro">Supplier number</Label>
            <Input
              id="nro"
              type="number"
              required
              value={formData.nro}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, nro: e.target.value }))
              }
              placeholder="Ej: 103105247896"
              className={getFieldClassName("nro")}
            />
            {getFieldErrorMessage("nro") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nro")}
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
