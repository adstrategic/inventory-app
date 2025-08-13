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
import { useAlmacenForm } from "./hooks/useAlmacenForm";
import { Almacen } from "@/lib/api/almacenes";
import { CitySelector } from "../suppliers/city-selector";
import { PhoneInputField } from "../phone-input/phone-input";
import { PhoneHelp } from "../phone-input/phone-help";

interface AlmacenFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  almacenAEditar: Almacen | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const AlmacenForm = ({
  isDialogOpen,
  onClose,
  almacenAEditar,
  onSubmit,
  isLoading,
}: AlmacenFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
  } = useAlmacenForm(almacenAEditar, isDialogOpen);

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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {almacenAEditar ? "Edit Warehouse" : "Create New Warehouse"}
          </DialogTitle>
          <DialogDescription>
            {almacenAEditar
              ? "Update warehouse information in the system."
              : "Complete the form to register a new warehouse in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          {/* City */}
          <div className="space-y-2">
            <Label>City *</Label>
            <CitySelector
              selectedCiudad={formData.ALCiudadId}
              onCiudadSelect={(ciudadId) =>
                handleFieldChange("ALCiudadId", ciudadId)
              }
              error={getFieldErrorMessage("ALCiudadId")}
              initialCiudad={almacenAEditar?.ciudad}
            />
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="nombre">Name *</Label>
            <Input
              id="nombre"
              type="text"
              required
              value={formData.ALNombre}
              onChange={(e) => handleFieldChange("ALNombre", e.target.value)}
              placeholder="Ex: Main Warehouse"
              className={getFieldClassName("ALNombre")}
              maxLength={20}
            />
            {getFieldErrorMessage("ALNombre") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("ALNombre")}
              </p>
            )}
          </div>

          {/* Responsible */}
          <div className="space-y-2">
            <Label htmlFor="responsable">Responsible *</Label>
            <Input
              id="responsable"
              type="text"
              required
              value={formData.ALResponsable}
              onChange={(e) =>
                handleFieldChange("ALResponsable", e.target.value)
              }
              placeholder="Ex: John Doe"
              className={getFieldClassName("ALResponsable")}
              maxLength={20}
            />
            {getFieldErrorMessage("ALResponsable") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("ALResponsable")}
              </p>
            )}
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="direccion">Address *</Label>
            <Input
              id="direccion"
              type="text"
              required
              value={formData.ALDireccion}
              onChange={(e) => handleFieldChange("ALDireccion", e.target.value)}
              placeholder="Ex: 123 Main St"
              className={getFieldClassName("ALDireccion")}
              maxLength={20}
            />
            {getFieldErrorMessage("ALDireccion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("ALDireccion")}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="telefono">Phone</Label>
            <PhoneInputField
              value={formData.ALTelefono}
              onChange={(value) => handleFieldChange("ALTelefono", value)}
              placeholder="Ej: +57 301 123 4567"
              error={getFieldErrorMessage("ALTelefono")}
              disabled={isSubmitting || isLoading}
            />
            <PhoneHelp />
          </div>

          {/* Account Number */}
          <div className="space-y-2">
            <Label htmlFor="cuentaContable">Account Number</Label>
            <Input
              id="cuentaContable"
              type="text"
              value={formData.ALCuentaContable}
              onChange={(e) =>
                handleFieldChange("ALCuentaContable", e.target.value)
              }
              placeholder="Ex: 1234567890"
              className={getFieldClassName("ALCuentaContable")}
              maxLength={10}
            />
            {getFieldErrorMessage("ALCuentaContable") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("ALCuentaContable")}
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
              : almacenAEditar
              ? "Update Warehouse"
              : "Create Warehouse"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
