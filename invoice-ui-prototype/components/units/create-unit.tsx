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
    nombre: "",
    descripcion: "",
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
        nombre: unidadAEditar.nombre,
        descripcion: unidadAEditar.descripcion,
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
          id: unidadAEditar.id,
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
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Nueva Unidad
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Unidad" : "Crear Nueva Unidad"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica la información de la unidad seleccionada."
              : "Completa el formulario para registrar una nueva unidad en el sistema."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de Unidad *</Label>
            <Input
              id="nombre"
              type="text"
              required
              value={formData.nombre || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  nombre: e.target.value,
                }))
              }
              placeholder="Ej: Kilogramo"
              className={getFieldClassName("nombre")}
            />
            {getFieldErrorMessage("nombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nombre")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción *</Label>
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
              placeholder="Ej: Productos de Limpieza"
              className={getFieldClassName("descripcion")}
            />
            {getFieldErrorMessage("descripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("descripcion")}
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
            Cancelar
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading
              ? "Guardando..."
              : isEditing
              ? "Actualizar Unidad"
              : "Crear Unidad"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrearUnidadDialog;
