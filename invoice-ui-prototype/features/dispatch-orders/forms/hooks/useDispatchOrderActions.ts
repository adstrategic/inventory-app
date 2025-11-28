import { dispatchOrder } from "./../../../../../inventory/src/api/dispatch-order/dispatch-order.service";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  useDispatchOrder,
  useCreateDispatchOrder,
  useUpdateDispatchOrder,
  useEmitDispatchOrder,
} from "../../hooks/useDispatchOrders";
import type {
  CreateDispatchOrderData,
  UpdateDispatchOrderData,
} from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";

interface UseDispatchOrderActionsOptions {
  mode: "create" | "edit" | "emit";
  dispatchOrder?: DispatchOrder;
}

/**
 * Encapsulates all dispatch-order side effects (fetch header, submit mutations,
 * navigation, toasts) so forms only worry about validation/state.
 */
export function useDispatchOrderActions({
  mode,
  dispatchOrder,
}: UseDispatchOrderActionsOptions) {
  console.log("dispatchOrder", dispatchOrder);
  const router = useRouter();
  const { toast } = useToast();

  // Mutations
  const createMutation = useCreateDispatchOrder();
  const updateMutation = useUpdateDispatchOrder();
  const emitMutation = useEmitDispatchOrder();

  const handleSubmit = async (
    data: CreateDispatchOrderData | UpdateDispatchOrderData
  ) => {
    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    if (mode === "create" || mode === "edit") {
      await updateMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
      });
      toast({
        title: "Dispatch order updated successfully",
        description: "The dispatch order has been updated successfully",
      });
      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
    }

    if (mode === "emit") {
      await emitMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
      });
      toast({
        title: "Dispatch order emitted successfully",
        description: "The dispatch order has been emitted successfully",
      });
      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
      return;
    }
  };

  const isSubmitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    emitMutation.isPending;

  return {
    mode,
    isSubmitting,
    handleSubmit,
  };
}
