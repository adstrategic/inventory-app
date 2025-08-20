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
import { useUnitForm } from "./hooks/useUnitForm";
import { Unidad } from "@/lib/api/unidades";

interface UnitFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  unidadAEditar: Unidad | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
  defaultUnitName?: string;
}

export const UnitForm = ({
  isDialogOpen,
  onClose,
  unidadAEditar,
  onSubmit,
  isLoading,
  defaultUnitName,
}: UnitFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
  } = useUnitForm(unidadAEditar, isDialogOpen, defaultUnitName);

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
            {unidadAEditar ? "Edit Unit" : "Create New Unit"}
          </DialogTitle>
          <DialogDescription>
            {unidadAEditar
              ? "Update unit information in the system."
              : "Complete the form to register a new unit in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Unit Name */}
          <div className="space-y-2">
            <Label htmlFor="nombre">Unit Name *</Label>
            <Input
              id="UMNombre"
              type="text"
              required
              value={formData.UMNombre}
              onChange={(e) => handleFieldChange("UMNombre", e.target.value)}
              placeholder="Ex: KG"
              className={getFieldClassName("UMNombre")}
              maxLength={10}
            />
            {getFieldErrorMessage("UMNombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("UMNombre")}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="UMDescripcion"
              type="text"
              required
              value={formData.UMDescripcion}
              onChange={(e) =>
                handleFieldChange("UMDescripcion", e.target.value)
              }
              placeholder="Ex: Kilogram"
              className={getFieldClassName("UMDescripcion")}
              maxLength={30}
            />
            {getFieldErrorMessage("UMDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("UMDescripcion")}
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
          <Button onClick={handleSubmit} disabled={isSubmitting || isLoading}>
            {isSubmitting
              ? "Saving..."
              : unidadAEditar
              ? "Update Unit"
              : "Create Unit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
