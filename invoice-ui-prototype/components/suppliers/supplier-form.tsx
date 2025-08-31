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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Proveedor } from "@/lib/api/proveedores";
import { useSupplierForm } from "./hooks/useSupplierForm";
import { CitySelector } from "./city-selector";
import { PhoneInputField } from "../phone-input/phone-input";
import { PhoneHelp } from "../phone-input/phone-help";

interface SupplierFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  proveedorAEditar: Proveedor | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const SupplierForm = ({
  isDialogOpen,
  onClose,
  proveedorAEditar,
  onSubmit,
  isLoading,
}: SupplierFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
  } = useSupplierForm(proveedorAEditar, isDialogOpen);

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      // Send form data as-is - undefined values are handled automatically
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>
            {proveedorAEditar ? "Edit Supplier" : "Add New Supplier"}
          </DialogTitle>
          <DialogDescription>
            {proveedorAEditar
              ? "Update supplier information in the system."
              : "Complete the form to register a new supplier in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Description *</Label>
            <Input
              id="descripcion"
              type="text"
              required
              value={formData.MPDescripcion}
              onChange={(e) =>
                handleFieldChange("MPDescripcion", e.target.value)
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

          {/* Responsible */}
          <div className="space-y-2">
            <Label htmlFor="responsable">Responsible *</Label>
            <Input
              id="responsable"
              type="text"
              required
              value={formData.MPResponsable}
              onChange={(e) =>
                handleFieldChange("MPResponsable", e.target.value)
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

          {/* Direction */}
          <div className="space-y-2">
            <Label htmlFor="direccion">Direction *</Label>
            <Input
              id="direccion"
              type="text"
              required
              value={formData.MPDireccion}
              onChange={(e) => handleFieldChange("MPDireccion", e.target.value)}
              placeholder="Ej: Calle 72 # 15-45"
              className={getFieldClassName("MPDireccion")}
            />
            {getFieldErrorMessage("MPDireccion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPDireccion")}
              </p>
            )}
          </div>

          {/* City Selector */}
          <div className="space-y-2">
            <Label>City *</Label>
            <CitySelector
              selectedCiudad={formData.MPCiudadId}
              onCiudadSelect={(MPCiudadId) =>
                handleFieldChange("MPCiudadId", MPCiudadId)
              }
              error={getFieldErrorMessage("MPCiudadId")}
              initialCiudad={proveedorAEditar?.ciudad}
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="telefono">Main Phone *</Label>
            <PhoneInputField
              value={formData.MPTelefono1}
              onChange={(value) => handleFieldChange("MPTelefono1", value)}
              placeholder="Ej: +57 301 123 4567"
              error={getFieldErrorMessage("MPTelefono1")}
              disabled={isSubmitting || isLoading}
            />
            <PhoneHelp />
          </div>

          {/* Phone 2 */}
          <div className="space-y-2">
            <Label htmlFor="telefono">Phone 2</Label>
            <PhoneInputField
              value={formData.MPTelefono2}
              onChange={(value) => handleFieldChange("MPTelefono2", value)}
              placeholder="Ej: +57 301 123 4567"
              error={getFieldErrorMessage("MPTelefono2")}
              disabled={isSubmitting || isLoading}
            />
            <PhoneHelp />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Main Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.MPCorreo1}
              onChange={(e) => handleFieldChange("MPCorreo1", e.target.value)}
              placeholder="correo@ejemplo.com"
              className={getFieldClassName("MPCorreo1")}
            />
            {getFieldErrorMessage("MPCorreo1") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPCorreo1")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email 2</Label>
            <Input
              id="email"
              type="email"
              value={formData.MPCorreo2}
              onChange={(e) => handleFieldChange("MPCorreo2", e.target.value)}
              placeholder="correo@ejemplo.com"
              className={getFieldClassName("MPCorreo2")}
            />
            {getFieldErrorMessage("MPCorreo2") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPCorreo2")}
              </p>
            )}
          </div>

          {/* Retention */}
          <div className="space-y-2">
            <Label htmlFor="retencion">Retention</Label>
            <Select
              value={formData.MPRetencion}
              onValueChange={(value) => handleFieldChange("MPRetencion", value)}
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

          {/* Supplier Number */}
          <div className="col-span-2 space-y-2">
            <Label htmlFor="nro">Supplier number</Label>
            <Input
              id="nro"
              type="number"
              required
              disabled={proveedorAEditar !== null}
              value={formData.MPNro}
              onChange={(e) => handleFieldChange("MPNro", e.target.value)}
              placeholder="Ej: 103105247896"
              className={getFieldClassName("MPNro")}
            />
            {getFieldErrorMessage("MPNro") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("MPNro")}
              </p>
            )}
          </div>

          {/* General Error */}
          {fieldErrors.general && (
            <div className="col-span-2 space-y-2">
              <p className="text-red-500">{fieldErrors.general}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={handleSubmit}
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting ? "Saving..." : "Save supplier"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
