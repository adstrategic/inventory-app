import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  useCrearProveedor,
  useActualizarProveedor,
  useEliminarProveedor,
  useProveedor,
} from "./useSuppliers";
import type { Proveedor } from "@/lib/api/proveedores";
import {
  UpdateSupplierData,
  CreateSupplierData,
} from "../forms/supplier-form-schema";

/**
 * Custom hook that encapsulates all supplier modal logic including:
 * - Modal state management (open/close, mode)
 * - Supplier data state (for edit mode)
 * - Mutation logic (create/update/delete)
 * - Toast notifications
 * - Success callbacks
 *
 * This hook follows the single responsibility principle by centralizing
 * all modal-related logic in one place, eliminating prop drilling.
 *
 * @example
 * ```tsx
 * const supplierModal = useSupplierModal();
 *
 * // In your component:
 * <Button onClick={supplierModal.openCreate}>Create Supplier</Button>
 * <Button onClick={() => supplierModal.openEdit(supplier.MPOrgSecuencia)}>Edit</Button>
 *
 * <SupplierFormModal
 *   isOpen={supplierModal.isOpen}
 *   mode={supplierModal.mode}
 *   initialData={supplierModal.proveedor}
 *   onSubmit={supplierModal.handleSubmit}
 *   onClose={supplierModal.close}
 *   isLoading={supplierModal.isLoading}
 * />
 * ```
 */
export function useSupplierModal() {
  const { toast } = useToast();

  // Modal state
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [supplierSequence, setSupplierSequence] = useState<number | null>(null);

  // Fetch supplier data when in edit mode
  const proveedorQuery = useProveedor(
    supplierSequence || 0,
    mode === "edit" && !!supplierSequence
  );
  const proveedor = mode === "edit" ? proveedorQuery.data ?? null : null;
  const isLoadingSupplier = mode === "edit" ? proveedorQuery.isLoading : false;
  const supplierError = mode === "edit" ? proveedorQuery.error : null;

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [proveedorAEliminar, setProveedorAEliminar] = useState<{
    id: number;
    sequence: number;
    descripcion: string;
  } | null>(null);

  // Mutations
  const createMutation = useCrearProveedor();
  const updateMutation = useActualizarProveedor();
  const deleteMutation = useEliminarProveedor();

  // Handle form submission
  const handleSubmit = async (
    data: CreateSupplierData | UpdateSupplierData
  ) => {
    try {
      if (mode === "edit") {
        if (!proveedor) {
          throw new Error("No supplier data available for edit");
        }

        // Update existing supplier
        await updateMutation.mutateAsync({
          id: proveedor.MPId,
          data: data as UpdateSupplierData,
        });

        toast({
          title: "Supplier updated successfully",
          description: "The supplier has been updated successfully",
        });
      } else {
        // Create new supplier
        await createMutation.mutateAsync(data as CreateSupplierData);

        toast({
          title: "Supplier created successfully",
          description: "The supplier has been created successfully",
        });
      }

      // Close modal on success
      setIsOpen(false);
      setSupplierSequence(null);
    } catch (error: any) {
      // Error is handled by the form (displays red error message)
      // Also show toast for additional feedback
      toast({
        variant: "destructive",
        title:
          mode === "edit"
            ? "Error updating supplier"
            : "Error creating supplier",
        description: error.message || "An error occurred",
      });

      // Re-throw to let form handle it
      throw error;
    }
  };

  // Handle supplier deletion
  const handleDelete = async (supplierId: number, sequence: number) => {
    try {
      await deleteMutation.mutateAsync({ id: supplierId, sequence });

      toast({
        title: "Supplier deleted successfully",
        description: "The supplier has been deleted successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting supplier",
        description:
          error.message || "An error occurred while deleting the supplier",
      });
      throw error;
    }
  };

  // Delete modal control functions
  const openDeleteModal = (
    id: number,
    descripcion: string,
    sequence: number
  ) => {
    setProveedorAEliminar({ id, sequence, descripcion });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProveedorAEliminar(null);
  };

  const handleDeleteWithConfirmation = async () => {
    if (!proveedorAEliminar) return;
    await handleDelete(proveedorAEliminar.id, proveedorAEliminar.sequence);
    closeDeleteModal();
  };

  // Modal control functions
  const openCreate = () => {
    setMode("create");
    setSupplierSequence(null);
    setIsOpen(true);
  };

  const openEdit = (sequence: number) => {
    setMode("edit");
    setSupplierSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setSupplierSequence(null);
  };

  // Computed loading states
  const isLoading = createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;

  return {
    // Modal state
    isOpen,
    mode,
    proveedor,

    // Supplier loading/error states
    isLoadingSupplier,
    supplierError,

    // Delete modal state
    isDeleteModalOpen,
    proveedorAEliminar,

    // Handlers
    handleSubmit,
    handleDelete,
    handleDeleteWithConfirmation,

    // Modal controls
    openCreate,
    openEdit,
    close,

    // Delete modal controls
    openDeleteModal,
    closeDeleteModal,

    // Loading states
    isLoading,
    isDeleting,
  };
}
