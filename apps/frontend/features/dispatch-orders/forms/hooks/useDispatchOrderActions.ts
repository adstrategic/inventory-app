import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  useUpdateDispatchOrder,
  useEmitDispatchOrder,
  useCreateDispatchOrderHeader,
} from "../../hooks/useDispatchOrders";
import type {
  UpdateDispatchOrderData,
  CreateDispatchOrderHeaderData,
} from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";

interface UseDispatchOrderActionsOptions {
  mode: "create" | "edit" | "emit";
  dispatchOrder?: DispatchOrder;
}

/**
 * Encapsulates dispatch-order side effects for form submission.
 *
 * Note: With the new real-time architecture:
 * - CREATE mode: Creates header via form submit, then redirects to edit page
 * - EDIT mode: Updates header fields only (items are saved in real-time)
 * - EMIT mode: Emits the dispatch order
 */
export function useDispatchOrderActions({
  mode,
  dispatchOrder,
}: UseDispatchOrderActionsOptions) {
  const router = useRouter();
  const { toast } = useToast();

  // Mutations for all modes
  const createHeaderMutation = useCreateDispatchOrderHeader();
  const updateMutation = useUpdateDispatchOrder();
  const emitMutation = useEmitDispatchOrder();

  /**
   * Handle form submission
   * - CREATE mode: Creates header, then redirects to edit page
   * - EDIT mode: Updates header fields only (items are saved in real-time)
   * - EMIT mode: Emits the dispatch order
   */
  const handleSubmit = async (
    data: UpdateDispatchOrderData | CreateDispatchOrderHeaderData,
    emails?: string[],
    sendEmail = true,
  ) => {
    if (mode === "create") {
      // Create header (data is already validated as CreateDispatchOrderHeaderData)
      const createdOrder = await createHeaderMutation.mutateAsync(
        data as CreateDispatchOrderHeaderData
      );
      const sequence = createdOrder.DOGOrgSecuencia;

      toast({
        title: "Order created",
        description: "You can now add items to the order",
      });

      // Redirect to edit page so the user can reload without losing data
      router.push(`/dispatch-orders/edit/${sequence}`);
      return;
    }

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    if (mode === "edit") {
      // Nothing changed in the header: do not call the API.
      if (Object.keys(data).length === 0) {
        toast({ title: "No changes to save" });
        router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
        return;
      }

      // Update header fields only (items are managed separately via real-time API)
      await updateMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
      });

      toast({
        title: "Dispatch order updated successfully",
        description: "The dispatch order header has been updated successfully",
      });

      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
      return;
    }

    if (mode === "emit") {
      // Emit the dispatch order
      await emitMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
        emails,
        sendEmail,
      });

      toast({
        title: "Dispatch order emitted successfully",
        description: sendEmail
          ? "The dispatch order has been emitted successfully"
          : "The dispatch order was emitted without emailing the client",
      });

      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
      return;
    }
  };

  const isSubmitting =
    createHeaderMutation.isPending ||
    updateMutation.isPending ||
    emitMutation.isPending;

  return {
    mode,
    isSubmitting,
    handleSubmit,
  };
}
