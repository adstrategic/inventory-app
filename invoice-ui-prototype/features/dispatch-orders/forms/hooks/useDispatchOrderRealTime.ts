import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useDispatchOrder } from "../../hooks/useDispatchOrders";
import { useCreateDispatchOrderHeader } from "../../hooks/useDispatchOrders";
import type { CreateDispatchOrderHeaderData } from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";

interface UseDispatchOrderRealTimeProps {
  mode: "create" | "edit" | "emit";
  sequence?: number;
}

/**
 * Hook that manages all real-time operations for dispatch orders:
 * - Header creation and state
 * - Fetching dispatch order data
 *
 * Note: Form synchronization is handled automatically by react-hook-form's 'values' prop
 * in useDispatchOrderForm, so we don't need to manually update the form here.
 */
export function useDispatchOrderRealTime({
  mode,
  sequence,
}: UseDispatchOrderRealTimeProps) {
  const router = useRouter();
  const { toast } = useToast();

  // State for header-first flow
  const [isHeaderCreated, setIsHeaderCreated] = useState(
    mode === "edit" || mode === "emit" ? true : false
  );
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(
    mode === "edit" || mode === "emit" ? sequence ?? null : null
  );

  // Fetch dispatch order in edit/emit mode
  const dispatchOrderQueryEdit = useDispatchOrder(
    mode === "edit" || mode === "emit" ? sequence ?? 0 : 0,
    mode === "edit" || mode === "emit"
  );

  // Fetch dispatch order in create mode after header is created
  const dispatchOrderQueryCreate = useDispatchOrder(
    currentOrderId || 0,
    mode === "create" ? !!currentOrderId : false
  );

  // Get dispatch order based on mode
  const dispatchOrder = useMemo(() => {
    if (mode === "edit" || mode === "emit") {
      return dispatchOrderQueryEdit.data;
    }
    return dispatchOrderQueryCreate.data;
  }, [mode, dispatchOrderQueryEdit.data, dispatchOrderQueryCreate.data]);

  const isLoading = useMemo(() => {
    if (mode === "edit" || mode === "emit") {
      return dispatchOrderQueryEdit.isLoading;
    }
    return dispatchOrderQueryCreate.isLoading;
  }, [
    mode,
    dispatchOrderQueryEdit.isLoading,
    dispatchOrderQueryCreate.isLoading,
  ]);

  const isError = useMemo(() => {
    if (mode === "edit" || mode === "emit") {
      return dispatchOrderQueryEdit.isError;
    }
    return dispatchOrderQueryCreate.isError;
  }, [mode, dispatchOrderQueryEdit.isError, dispatchOrderQueryCreate.isError]);

  const error = useMemo(() => {
    if (mode === "edit" || mode === "emit") {
      return dispatchOrderQueryEdit.error;
    }
    return dispatchOrderQueryCreate.error;
  }, [mode, dispatchOrderQueryEdit.error, dispatchOrderQueryCreate.error]);

  // Header creation mutation
  const createHeaderMutation = useCreateDispatchOrderHeader();

  // Update order ID when dispatch order loads in edit/emit mode
  useEffect(() => {
    if ((mode === "edit" || mode === "emit") && dispatchOrder) {
      setCurrentOrderId(dispatchOrder.DOGOrgSecuencia);
      setIsHeaderCreated(true);
    }
  }, [mode, dispatchOrder]);

  /**
   * Create header with validated data from multi-step form
   * This function receives already-validated data from step 1
   *
   * Note: Error handling is done in DispatchOrderForm via useDispatchOrderFormLogic
   * which has access to the form instance for proper error display
   *
   * @returns The sequence number of the created dispatch order
   */
  const handleCreateHeader = async (
    headerData: CreateDispatchOrderHeaderData
  ): Promise<number> => {
    const createdOrder = await createHeaderMutation.mutateAsync(headerData);
    const sequence = createdOrder.DOGOrgSecuencia;
    setCurrentOrderId(sequence);
    setIsHeaderCreated(true);

    toast({
      title: "Order created",
      description: "You can now add items to the order",
    });

    return sequence;
  };

  return {
    // State
    dispatchOrder,
    isLoading,
    isError,
    error,
    isHeaderCreated,
    currentOrderId,

    // Actions
    handleCreateHeader,
    isCreatingHeader: createHeaderMutation.isPending,
  };
}
