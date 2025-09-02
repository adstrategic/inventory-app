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
import { useProductForm } from "./hooks/useProductForm";
import { Producto } from "@/lib/api/productos";
import { GroupSelector } from "./group-selector";
import { UnitSelector } from "./unit-selector";
import { CurrencyInput } from "../currency-input";
import { PercentageInput } from "../percentage-input";

interface ProductFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  productoAEditar: Producto | null;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const ProductForm = ({
  isDialogOpen,
  onClose,
  productoAEditar,
  onSubmit,
  isLoading,
}: ProductFormProps) => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateForm,
    parseApiErrors,
  } = useProductForm(productoAEditar, isDialogOpen);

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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-scroll">
        <DialogHeader>
          <DialogTitle>
            {productoAEditar ? "Edit Product" : "Create New Product"}
          </DialogTitle>
          <DialogDescription>
            {productoAEditar
              ? "Update product information in the system."
              : "Complete the form to register a new product in the system."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          {/* Group Selector */}
          <div className="space-y-2">
            <Label>Group *</Label>
            <GroupSelector
              selectedGroupId={productoAEditar?.grupo || null}
              onGroupSelect={(CKGrupoId) =>
                handleFieldChange("CKGrupoId", CKGrupoId)
              }
              error={getFieldErrorMessage("CKGrupoId")}
              disabled={!!productoAEditar}
            />
          </div>

          {/* Unit Selector */}
          <div className="space-y-2">
            <Label>Unit *</Label>
            <UnitSelector
              selectedUnit={productoAEditar?.unidadDeMedida || null}
              onUnitSelect={(CKUnidadMedidaId) =>
                handleFieldChange("CKUnidadMedidaId", CKUnidadMedidaId)
              }
              error={getFieldErrorMessage("CKUnidadMedidaId")}
              disabled={!!productoAEditar}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="CKDescripcion">Description *</Label>
            <Input
              id="CKDescripcion"
              type="text"
              required
              value={formData.CKDescripcion}
              onChange={(e) =>
                handleFieldChange("CKDescripcion", e.target.value)
              }
              placeholder="Ex: Premium Cleaning Product"
              className={getFieldClassName("CKDescripcion")}
              maxLength={40}
            />
            {getFieldErrorMessage("CKDescripcion") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKDescripcion")}
              </p>
            )}
          </div>

          {/* Reference */}
          <div className="space-y-2">
            <Label htmlFor="CKReferencia">Reference</Label>
            <Input
              id="CKReferencia"
              type="text"
              value={formData.CKReferencia}
              onChange={(e) =>
                handleFieldChange("CKReferencia", e.target.value)
              }
              placeholder="Ex: REF-001"
              className={getFieldClassName("CKReferencia")}
              maxLength={20}
            />
            {getFieldErrorMessage("CKReferencia") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKReferencia")}
              </p>
            )}
          </div>

          {/* Public Price */}
          <div className="space-y-2">
            <Label htmlFor="CKPrecioPublico">Public Price *</Label>
            <CurrencyInput
              value={formData.CKPrecioPublico}
              onChange={(value) => handleFieldChange("CKPrecioPublico", value)}
              placeholder="0,00"
              className={getFieldClassName("CKPrecioPublico")}
              error={getFieldErrorMessage("CKPrecioPublico")}
              required
              min={0}
            />
            {getFieldErrorMessage("CKPrecioPublico") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKPrecioPublico")}
              </p>
            )}
          </div>

          {/* Sale Price 1 */}
          <div className="space-y-2">
            <Label htmlFor="CKPrecioVenta1">Sale Price 1 *</Label>
            <CurrencyInput
              value={formData.CKPrecioVenta1}
              onChange={(value) => handleFieldChange("CKPrecioVenta1", value)}
              placeholder="0,00"
              className={getFieldClassName("CKPrecioVenta1")}
              error={getFieldErrorMessage("CKPrecioVenta1")}
              required
              min={0}
            />
            {getFieldErrorMessage("CKPrecioVenta1") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKPrecioVenta1")}
              </p>
            )}
          </div>

          {/* Sale Price 2 */}
          <div className="space-y-2">
            <Label htmlFor="CKPrecioVenta2">Sale Price 2 *</Label>
            <CurrencyInput
              value={formData.CKPrecioVenta2}
              onChange={(value) => handleFieldChange("CKPrecioVenta2", value)}
              placeholder="0,00"
              className={getFieldClassName("CKPrecioVenta2")}
              error={getFieldErrorMessage("CKPrecioVenta2")}
              required
              min={0}
            />
            {getFieldErrorMessage("CKPrecioVenta2") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKPrecioVenta2")}
              </p>
            )}
          </div>

          {/* Margin Percentage */}
          <div className="space-y-2">
            <Label htmlFor="CKPorcenMargen">Margin Percentage *</Label>
            <PercentageInput
              value={formData.CKPorcenMargen}
              onChange={(value) => handleFieldChange("CKPorcenMargen", value)}
              placeholder="0,00"
              className={getFieldClassName("CKPorcenMargen")}
              error={getFieldErrorMessage("CKPorcenMargen")}
              required
              min={0}
              max={100}
            />
            {getFieldErrorMessage("CKPorcenMargen") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKPorcenMargen")}
              </p>
            )}
          </div>

          {/* Margin Discount Percentage */}
          <div className="space-y-2">
            <Label htmlFor="CKPorcenMargenTopeDesc">
              Margin Discount Percentage *
            </Label>
            <PercentageInput
              value={formData.CKPorcenMargenTopeDesc}
              onChange={(value) =>
                handleFieldChange("CKPorcenMargenTopeDesc", value)
              }
              placeholder="0,00"
              className={getFieldClassName("CKPorcenMargenTopeDesc")}
              error={getFieldErrorMessage("CKPorcenMargenTopeDesc")}
              required
              min={0}
              max={100}
              disabled={formData.CKTopeDescuento > 0}
            />
            {getFieldErrorMessage("CKPorcenMargenTopeDesc") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKPorcenMargenTopeDesc")}
              </p>
            )}
            {formData.CKTopeDescuento > 0 && (
              <p className="text-sm text-gray-500">
                This field is disabled when Discount Limit is set
              </p>
            )}
          </div>

          {/* Discount Limit */}
          <div className="space-y-2">
            <Label htmlFor="CKTopeDescuento">Discount Limit *</Label>
            <CurrencyInput
              value={formData.CKTopeDescuento}
              onChange={(value) => handleFieldChange("CKTopeDescuento", value)}
              placeholder="0,00"
              className={getFieldClassName("CKTopeDescuento")}
              error={getFieldErrorMessage("CKTopeDescuento")}
              required
              min={0}
              disabled={formData.CKPorcenMargenTopeDesc > 0}
            />
            {getFieldErrorMessage("CKTopeDescuento") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKTopeDescuento")}
              </p>
            )}
            {formData.CKPorcenMargenTopeDesc > 0 && (
              <p className="text-sm text-gray-500">
                This field is disabled when Margin Discount Percentage is set
              </p>
            )}
          </div>

          {/* VAT */}
          <div className="space-y-2">
            <Label htmlFor="CKIva">VAT *</Label>
            <PercentageInput
              value={formData.CKIva || 0}
              onChange={(value) => handleFieldChange("CKIva", value)}
              placeholder="0,00"
              className={getFieldClassName("CKIva")}
              error={getFieldErrorMessage("CKIva")}
              required
              min={0}
              max={100}
              disabled={formData.CKExento}
            />
            {getFieldErrorMessage("CKIva") && (
              <p className="text-sm text-red-600 mt-1">
                {getFieldErrorMessage("CKIva")}
              </p>
            )}
          </div>

          {/* Exempt */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="CKExento"
                checked={formData.CKExento}
                onCheckedChange={(checked) =>
                  handleFieldChange("CKExento", checked)
                }
              />
              <Label htmlFor="CKExento">Exempt?</Label>
            </div>
            {formData.CKExento && (
              <p className="text-sm text-gray-500">
                VAT field is disabled when product is exempt
              </p>
            )}
          </div>

          {/* General Error */}
          {fieldErrors.general && (
            <div className="col-span-2 space-y-2">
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
              : productoAEditar
              ? "Update Product"
              : "Create Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
