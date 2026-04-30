import { useToast } from "@/hooks/use-toast";
import {
  useCrearAlmacen,
  useActualizarAlmacen,
  useEliminarAlmacen,
} from "./useAlmacenes";
import { AlmacenFormData } from "../schemas/almacen-form-schema";
import { ActualizarAlmacenData } from "../schemas/almacen-form-schema";

/**
 * Custom hook that encapsulates all almacen business logic and side effects:
 * - Create/Update/Delete operations
 * - Toast notifications
 * - Success/Error handling
 *
 * This hook follows the Single Responsibility Principle by handling ONLY
 * business logic and side effects, not UI state.
 *
 * @example
 * ```tsx
 * const almacenActions = useAlmacenActions();
 *
 * // Create an almacen
 * await almacenActions.handleCreate(formData);
 *
 * // Update an almacen
 * await almacenActions.handleUpdate(almacenId, updatedData);
 *
 * // Delete an almacen
 * await almacenActions.handleDelete(almacenId, sequence);
 * ```
 */
export function useAlmacenActions() {
  const { toast } = useToast();

  // React Query mutations
  const createMutation = useCrearAlmacen();
  const updateMutation = useActualizarAlmacen();
  const deleteMutation = useEliminarAlmacen();

  /**
   * Create a new almacen
   */
  const handleCreate = async (data: AlmacenFormData) => {
    await createMutation.mutateAsync(data);

    toast({
      title: "Warehouse created successfully",
      description: "The warehouse has been added to the system",
    });
  };

  /**
   * Update an existing almacen
   */
  const handleUpdate = async (id: number, data: ActualizarAlmacenData) => {
    await updateMutation.mutateAsync({ id, data });

    toast({
      title: "Warehouse updated successfully",
      description: "The warehouse has been updated successfully",
    });
  };

  /**
   * Delete an almacen
   */
  const handleDelete = async (id: number, sequence: number) => {
    try {
      await deleteMutation.mutateAsync({ id, sequence });

      toast({
        title: "Warehouse deleted successfully",
        description: "The warehouse has been deleted from the system",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting warehouse",
        description:
          error.message || "An error occurred while deleting the warehouse",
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

