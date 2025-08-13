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
import { Checkbox } from "@/components/ui/checkbox";
import { useMovementTypeForm } from "./hooks/useMovementTypeForm";
import { TipoMovimiento } from "@/lib/api/tmovkar";

interface MovementTypeFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  tipoMovimientoAEditar: TipoMovimiento | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const MovementTypeForm = ({
  isDialogOpen,
  onClose,
  tipoMovimientoAEditar,
  onSubmit,
  isLoading,
}: MovementTypeFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
  } = useMovementTypeForm(tipoMovimientoAEditar, isDialogOpen);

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
            {tipoMovimientoAEditar
              ? "Edit Movement Type"
              : "Create New Movement Type"}
          </DialogTitle>
          <DialogDescription>
            {tipoMovimientoAEditar
              ? "Update movement type information in the system."
              : "Complete the form to register a new movement type in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="TDescripcion">Description *</Label>
            <Input
              id="TDescripcion"
              type="text"
              required
              value={formData.TDescripcion}
              onChange={(e) =>
                handleFieldChange("TDescripcion", e.target.value)
              }
              placeholder="Ex: Entry"
              className={getFieldClassName("TDescripcion")}
              maxLength={50}
            />
            {getFieldErrorMessage("TDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TDescripcion")}
              </p>
            )}
          </div>

          {/* Abbreviation */}
          <div className="space-y-2">
            <Label htmlFor="TAbreviatura">Abbreviation *</Label>
            <Input
              id="TAbreviatura"
              type="text"
              required
              value={formData.TAbreviatura}
              onChange={(e) =>
                handleFieldChange("TAbreviatura", e.target.value)
              }
              placeholder="Ex: ENT"
              className={getFieldClassName("TAbreviatura")}
              maxLength={10}
            />
            {getFieldErrorMessage("TAbreviatura") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TAbreviatura")}
              </p>
            )}
          </div>

          {/* Affects */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="TAfecta"
                checked={formData.TAfecta}
                onCheckedChange={(checked) =>
                  handleFieldChange("TAfecta", checked === true)
                }
              />
              <Label htmlFor="TAfecta">Affects inventory</Label>
            </div>
            {getFieldErrorMessage("TAfecta") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TAfecta")}
              </p>
            )}
          </div>

          {/* Order */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="TPedido"
                checked={formData.TPedido}
                onCheckedChange={(checked) =>
                  handleFieldChange("TPedido", checked === true)
                }
              />
              <Label htmlFor="TPedido">Order type</Label>
            </div>
            {getFieldErrorMessage("TPedido") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TPedido")}
              </p>
            )}
          </div>

          {/* Invoice */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="TFactura"
                checked={formData.TFactura}
                onCheckedChange={(checked) =>
                  handleFieldChange("TFactura", checked === true)
                }
              />
              <Label htmlFor="TFactura">Invoice type</Label>
            </div>
            {getFieldErrorMessage("TFactura") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TFactura")}
              </p>
            )}
          </div>

          {/* Provider */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="TProv"
                checked={formData.TProv}
                onCheckedChange={(checked) =>
                  handleFieldChange("TProv", checked === true)
                }
              />
              <Label htmlFor="TProv">Provider type</Label>
            </div>
            {getFieldErrorMessage("TProv") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("TProv")}
              </p>
            )}
          </div>

          {/* General Error */}
          {fieldErrors.general && (
            <div className="col-span-2">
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
              : tipoMovimientoAEditar
              ? "Update Movement Type"
              : "Create Movement Type"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
