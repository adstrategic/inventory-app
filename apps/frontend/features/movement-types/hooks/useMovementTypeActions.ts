import { useToast } from "@/hooks/use-toast";
import {
  useCrearMovementType,
  useActualizarMovementType,
  useEliminarMovementType,
} from "./useMovementTypes";
import {
  MovementTypeFormData,
  ActualizarMovementTypeData,
} from "../schemas/movement-type-schema";

/**
 * Custom hook that encapsulates all movement type business logic and side effects:
 * - Create/Update/Delete operations
 * - Toast notifications
 * - Success/Error handling
 *
 * This hook follows the Single Responsibility Principle by handling ONLY
 * business logic and side effects, not UI state.
 *
 * @example
 * ```tsx
 * const movementTypeActions = useMovementTypeActions();
 *
 * // Create a movement type
 * await movementTypeActions.handleCreate(formData);
 *
 * // Update a movement type
 * await movementTypeActions.handleUpdate(movementTypeId, updatedData);
 *
 * // Delete a movement type
 * await movementTypeActions.handleDelete(movementTypeId, sequence);
 * ```
 */
export function useMovementTypeActions() {
  const { toast } = useToast();

  // React Query mutations
  const createMutation = useCrearMovementType();
  const updateMutation = useActualizarMovementType();
  const deleteMutation = useEliminarMovementType();

  /**
   * Create a new movement type
   */
  const handleCreate = async (data: MovementTypeFormData) => {
    await createMutation.mutateAsync(data);

    toast({
      title: "Movement type created successfully",
      description: "The movement type has been added to the system",
    });
  };

  /**
   * Update an existing movement type
   */
  const handleUpdate = async (
    id: number,
    data: ActualizarMovementTypeData
  ) => {
    await updateMutation.mutateAsync({ id, data });

    toast({
      title: "Movement type updated successfully",
      description: "The movement type has been updated successfully",
    });
  };

  /**
   * Delete a movement type
   */
  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);

      toast({
        title: "Movement type deleted successfully",
        description: "The movement type has been deleted from the system",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting movement type",
        description:
          error.message || "An error occurred while deleting the movement type",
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
