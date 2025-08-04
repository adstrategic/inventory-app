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
import { useCrearGrupo, useActualizarGrupo } from "@/hooks/useGroups";
import { Pais, CrearPaisData } from "@/lib/api/geography";
import { useActualizarPais, useCrearPais } from "@/hooks/useGeography";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  paisAEditar: Pais | null;
  setPaisAEditar: Dispatch<SetStateAction<Pais | null>>;
  onPaisCreated?: (pais: Pais) => void;
  onPaisUpdated?: (pais: Pais) => void;
}

const CrearPaisDialog = ({
  isDialogOpen,
  setIsDialogOpen,
  paisAEditar,
  setPaisAEditar,
  onPaisCreated,
  onPaisUpdated,
}: Props) => {
  const baseFormData: CrearPaisData = {
    nombre: "",
    codigo: "",
  };

  const [formData, setFormData] = useState(baseFormData);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Hooks para mutaciones
  const crearPaisMutation = useCrearPais();
  const actualizarPaisMutation = useActualizarPais();

  // Determinar si estamos editando
  const isEditing = !!paisAEditar;

  // Actualizar formulario cuando cambia el grupo a editar
  useEffect(() => {
    if (paisAEditar) {
      setFormData({
        nombre: paisAEditar.nombre,
        codigo: paisAEditar.codigo,
      });
    } else {
      setFormData(baseFormData);
    }
  }, [paisAEditar]);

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
      if (isEditing && paisAEditar) {
        const updatedPais = await actualizarPaisMutation.mutateAsync({
          id: paisAEditar.id,
          data: formData,
        });

        onPaisUpdated?.(updatedPais);
        handleClose();
      } else {
        const newPais = await crearPaisMutation.mutateAsync(formData);

        onPaisCreated?.(newPais);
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
            `Error al ${isEditing ? "actualizar" : "crear"} el pais`
        );
      }
    }
  };

  const handleClose = () => {
    setIsDialogOpen(false);
    setFormData(baseFormData);
    setError("");
    setFieldErrors({});
    if (setPaisAEditar) {
      setPaisAEditar(null);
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
    crearPaisMutation.isPending || actualizarPaisMutation.isPending;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Pais
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Pais" : "Crear Nuevo Pais"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica la información del pais seleccionado."
              : "Completa el formulario para registrar un nuevo pais en el sistema."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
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
              placeholder="Ej: Productos de Limpieza"
              className={getFieldClassName("nombre")}
            />
            {getFieldErrorMessage("nombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("nombre")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="codigo">Abreviación de Pais *</Label>
            <Input
              id="codigo"
              type="text"
              required
              value={formData.codigo || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  codigo: e.target.value,
                }))
              }
              placeholder="Ej: CO"
              className={getFieldClassName("codigo")}
            />
            {getFieldErrorMessage("codigo") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("codigo")}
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
              ? "Actualizar Pais"
              : "Crear Pais"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrearPaisDialog;
