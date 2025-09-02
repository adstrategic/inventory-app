import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGroupForm } from "./hooks/useGroupForm";
import { Grupo } from "@/lib/api/groups";

interface GroupFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  grupoAEditar: Grupo | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const GroupForm = ({
  isDialogOpen,
  onClose,
  grupoAEditar,
  onSubmit,
  isLoading,
}: GroupFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
    isLoadingSiguienteNumero,
  } = useGroupForm(grupoAEditar, isDialogOpen);

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      resetForm();
      onClose();
    } catch (error: any) {
      parseApiErrors(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      resetForm();
      onClose();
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

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {grupoAEditar ? "Edit Group" : "Create New Group"}
          </DialogTitle>
          <DialogDescription>
            {grupoAEditar
              ? "Update group information in the system."
              : "Complete the form to register a new group in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Group Number */}
          <div className="space-y-2">
            <Label htmlFor="GNro">Group Number *</Label>
            <Input
              id="GNro"
              type="number"
              required
              value={formData.GNro || ""}
              onChange={(e) =>
                handleFieldChange("GNro", Number(e.target.value) || 0)
              }
              placeholder={isLoadingSiguienteNumero ? "Loading..." : "Ex: 1"}
              className={getFieldClassName("GNro")}
              min="1"
              disabled={isLoadingSiguienteNumero || !!grupoAEditar}
            />
            {isLoadingSiguienteNumero && (
              <p className="text-sm text-blue-600 mt-1">
                Searching for next available number...
              </p>
            )}
            {getFieldErrorMessage("GNro") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("GNro")}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="GDescripcion"
              type="text"
              required
              value={formData.GDescripcion}
              onChange={(e) =>
                handleFieldChange("GDescripcion", e.target.value)
              }
              placeholder="Ex: Cleaning Products"
              className={getFieldClassName("GDescripcion")}
            />
            {getFieldErrorMessage("GDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("GDescripcion")}
              </p>
            )}
          </div>

          {/* General Error */}
          {fieldErrors.general && (
            <div className="space-y-2">
              <p className="text-sm text-red-600">{fieldErrors.general}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            className=""
            onClick={handleSubmit}
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting
              ? "Saving..."
              : grupoAEditar
              ? "Update Group"
              : "Create Group"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
