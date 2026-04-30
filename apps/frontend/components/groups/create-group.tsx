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
import { useCrearGrupo, useActualizarGrupo } from "./hooks/useGroups";
import { Grupo, CrearGrupoData } from "@/lib/api/groups";

interface Props {
  isDialogOpen: boolean;
  setIsDialogOpen: Dispatch<SetStateAction<boolean>>;
  grupoAEditar?: Grupo | null;
  setGrupoAEditar?: Dispatch<SetStateAction<Grupo | null>>;
  onGrupoCreated?: (grupo: Grupo) => void;
  onGrupoUpdated?: (grupo: Grupo) => void;
}

const CrearGrupoDialog = ({
  isDialogOpen,
  setIsDialogOpen,
  grupoAEditar,
  setGrupoAEditar,
  onGrupoCreated,
  onGrupoUpdated,
}: Props) => {
  const baseFormData: CrearGrupoData = {
    GNro: 0,
    GDescripcion: "",
  };

  const [formData, setFormData] = useState(baseFormData);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Hooks para mutaciones
  const crearGrupoMutation = useCrearGrupo();
  const actualizarGrupoMutation = useActualizarGrupo();

  // Determinar si estamos editando
  const isEditing = !!grupoAEditar;

  // Actualizar formulario cuando cambia el grupo a editar
  useEffect(() => {
    if (grupoAEditar) {
      setFormData({
        GNro: grupoAEditar.GNro,
        GDescripcion: grupoAEditar.GDescripcion,
      });
    } else {
      setFormData(baseFormData);
    }
  }, [grupoAEditar]);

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
      if (isEditing && grupoAEditar) {
        const updatedGrupo = await actualizarGrupoMutation.mutateAsync({
          id: grupoAEditar.GId,
          data: formData,
        });

        onGrupoUpdated?.(updatedGrupo);
        handleClose();
      } else {
        const newGrupo = await crearGrupoMutation.mutateAsync(formData);

        onGrupoCreated?.(newGrupo);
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
            `Error al ${isEditing ? "actualizar" : "crear"} el grupo`
        );
      }
    }
  };

  const handleClose = () => {
    setIsDialogOpen(false);
    setFormData(baseFormData);
    setError("");
    setFieldErrors({});
    if (setGrupoAEditar) {
      setGrupoAEditar(null);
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
    crearGrupoMutation.isPending || actualizarGrupoMutation.isPending;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button className="">
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Grupo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Grupo" : "Crear Nuevo Grupo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica la información del grupo seleccionado."
              : "Completa el formulario para registrar un nuevo grupo en el sistema."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nro">Número de Grupo *</Label>
            <Input
              id="GNro"
              type="number"
              required
              value={formData.GNro || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  GNro: Number(e.target.value) || 0,
                }))
              }
              placeholder="Ej: 1"
              className={getFieldClassName("GNro")}
              min="1"
            />
            {getFieldErrorMessage("GNro") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("GNro")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción *</Label>
            <Input
              id="GDescripcion"
              type="text"
              required
              value={formData.GDescripcion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  GDescripcion: e.target.value,
                }))
              }
              placeholder="Ej: Productos de Limpieza"
              className={getFieldClassName("GDescripcion")}
            />
            {getFieldErrorMessage("GDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("GDescripcion")}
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
          <Button className="" onClick={handleSubmit} disabled={isLoading}>
            {isLoading
              ? "Guardando..."
              : isEditing
              ? "Actualizar Grupo"
              : "Crear Grupo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrearGrupoDialog;
