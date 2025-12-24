// Hooks
import { useToast } from "@/hooks/use-toast";
import {
  useCrearVendedor,
  useActualizarVendedor,
  useEliminarVendedor,
} from "./useVendedores";

// Types
import {
  CreateVendedorData,
  UpdateVendedorData,
} from "../schemas/vendedor-form-schema";

/**
 * Custom hook that encapsulates all vendedor business logic and side effects:
 * - Create/Update/Delete operations
 * - Toast notifications
 * - Success/Error handling
 *
 * This hook follows the Single Responsibility Principle by handling ONLY
 * business logic and side effects, not UI state.
 *
 * @example
 * ```tsx
 * const vendedorActions = useVendedorActions();
 *
 * // Create a vendedor
 * await vendedorActions.handleCreate(formData);
 *
 * // Update a vendedor
 * await vendedorActions.handleUpdate(vendedorId, updatedData);
 *
 * // Delete a vendedor
 * await vendedorActions.handleDelete(vendedorId);
 * ```
 */
export function useVendedorActions() {
  const { toast } = useToast();

  // React Query mutations
  const createMutation = useCrearVendedor();
  const updateMutation = useActualizarVendedor();
  const deleteMutation = useEliminarVendedor();

  /**
   * Create a new vendedor
   */
  const handleCreate = async (data: CreateVendedorData) => {
    await createMutation.mutateAsync(data);

    toast({
      title: "Vendor created successfully",
      description: "The vendor has been added to the system",
    });
  };

  /**
   * Update an existing vendedor
   */
  const handleUpdate = async (id: number, data: UpdateVendedorData) => {
    await updateMutation.mutateAsync({ id, data });

    toast({
      title: "Vendor updated successfully",
      description: "The vendor has been updated successfully",
    });
  };

  /**
   * Delete a vendedor
   */
  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);

      toast({
        title: "Vendor deleted successfully",
        description: "The vendor has been deleted from the system",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting vendor",
        description:
          error.message || "An error occurred while deleting the vendor",
      });

      // Re-throw to allow caller to handle if needed
      throw error;
    }
  };

  return {
    // Action handlers
    handleCreate,
    handleUpdate,
    handleDelete,

    // Loading states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Combined loading state for forms
    isMutating: createMutation.isPending || updateMutation.isPending,
  };
}
