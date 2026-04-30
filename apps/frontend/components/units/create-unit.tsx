import { Plus } from "lucide-react";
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
import { SetStateAction, Dispatch, useState, useEffect } from "react";
import { CrearUnidadData, Unidad } from "@/lib/api/unidades";
import { useActualizarUnidad, useCrearUnidad } from "./hooks/useUnits";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  unidadAEditar?: Unidad | null;
  setUnidadAEditar?: Dispatch<SetStateAction<Unidad | null>>;
  onUnidadCreated?: (unidad: Unidad) => void;
  onUnidadUpdated?: (unidad: Unidad) => void;
}

const CrearUnidadDialog = ({
  isDialogOpen,
  setIsDialogOpen,
  unidadAEditar,
  setUnidadAEditar,
  onUnidadCreated,
  onUnidadUpdated,
}: Props) => {
  const baseFormData: CrearUnidadData = {
    UMNombre: "",
    UMDescripcion: "",
  };

  const [formData, setFormData] = useState(baseFormData);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Hooks para mutaciones
  const crearUnidadMutation = useCrearUnidad();
  const actualizarUnidadMutation = useActualizarUnidad();

  // Determinar si estamos editando
  const isEditing = !!unidadAEditar;

  // Actualizar formulario cuando cambia el grupo a editar
  useEffect(() => {
    if (unidadAEditar) {
      setFormData({
        UMNombre: unidadAEditar.UMNombre,
        UMDescripcion: unidadAEditar.UMDescripcion,
      });
    } else {
      setFormData(baseFormData);
    }
  }, [unidadAEditar]);

  // Limpiar errores cuando se abre/cierra el diálogo
  useEffect(() => {
    if (!isDialogOpen) {
      setError("");
      setFieldErrors({});
    }
  }, [isDialogOpen]);

  const handleSubmit = async () => {
    setError("");
    setFieldErrors({});

    try {
      if (isEditing && unidadAEditar) {
        const updatedUnidad = await actualizarUnidadMutation.mutateAsync({
          id: unidadAEditar.UMId,
          data: formData,
        });

        onUnidadUpdated?.(updatedUnidad);
        handleClose();
      } else {
        const newUnidad = await crearUnidadMutation.mutateAsync(formData);

        onUnidadCreated?.(newUnidad);
        handleClose();
      }
    } catch (error: any) {
      // Manejar errores de validación del backend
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
        setError(
          error.message ||
            `Error al ${isEditing ? "actualizar" : "crear"} la unidad`
        );
      }
    }
  };

  const handleClose = () => {
    setIsDialogOpen(false);
    setFormData(baseFormData);
    setError("");
    setFieldErrors({});
    if (setUnidadAEditar) {
      setUnidadAEditar(null);
    }
  };

  const getFieldClassName = (fieldName: string) => {
    return fieldErrors[fieldName]
      ? "border-red-500 focus-visible:ring-red-500"
      : "";
  };

  const getFieldErrorMessage = (fieldName: string) => {
    return fieldErrors[fieldName];
  };

  const isLoading =
    crearUnidadMutation.isPending || actualizarUnidadMutation.isPending;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button className="">
          <Plus className="mr-2 h-4 w-4" />
          New Unit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Unit" : "Create New Unit"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modify the information of the selected unit."
              : "Complete the form to register a new unit in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Unit Name *</Label>
            <Input
              id="nombre"
              type="text"
              required
              value={formData.UMNombre || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  UMNombre: e.target.value,
                }))
              }
              placeholder="Ex: Kilogram"
              className={getFieldClassName("UMNombre")}
            />
            {getFieldErrorMessage("UMNombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("UMNombre")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="descripcion"
              type="text"
              required
              value={formData.UMDescripcion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  UMDescripcion: e.target.value,
                }))
              }
              placeholder="Ex: Cleaning Products"
              className={getFieldClassName("UMDescripcion")}
            />
            {getFieldErrorMessage("UMDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("UMDescripcion")}
              </p>
            )}
          </div>

          {error && (
            <div className="space-y-2">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button className="" onClick={handleSubmit} disabled={isLoading}>
            {isLoading
              ? "Saving..."
              : isEditing
              ? "Update Unit"
              : "Create Unit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrearUnidadDialog;
