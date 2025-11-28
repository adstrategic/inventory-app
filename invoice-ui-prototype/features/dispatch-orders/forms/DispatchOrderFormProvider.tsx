"use client";

import { createContext, useContext, ReactNode } from "react";
import {
  useDispatchOrder,
  useCreateDispatchOrder,
  useUpdateDispatchOrder,
  useEmitDispatchOrder,
} from "../hooks/useDispatchOrders";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import type {
  CreateDispatchOrderData,
  UpdateDispatchOrderData,
} from "../schemas/dispatch-order-schema";
import { DispatchOrder } from "../types/server-types";

interface DispatchOrderFormContextValue {
  mode: "create" | "edit" | "emit";
  dispatchOrder: DispatchOrder | null;
  isLoading: boolean;
  isSubmitting: boolean;
  isError: boolean;
  error: Error | null;
  onSubmit: (
    data: CreateDispatchOrderData | UpdateDispatchOrderData
  ) => Promise<void>;
}

const DispatchOrderFormContext =
  createContext<DispatchOrderFormContextValue | null>(null);

interface DispatchOrderFormProviderProps {
  children: ReactNode;
  mode: "create" | "edit" | "emit";
  sequence: number;
}

export function DispatchOrderFormProvider({
  children,
  mode,
  sequence,
}: DispatchOrderFormProviderProps) {
  const router = useRouter();
  const { toast } = useToast();

  // Get dispatch order data if editing or emitting
  const dispatchOrderQuery = useDispatchOrder(
    mode === "edit" || mode === "emit" ? sequence : 0,
    mode === "edit" || mode === "emit"
  );
  const dispatchOrder =
    mode === "edit" || mode === "emit" ? dispatchOrderQuery.data ?? null : null;
  const isLoadingDispatchOrder =
    mode === "edit" || mode === "emit" ? dispatchOrderQuery.isLoading : false;
  const isError =
    mode === "edit" || mode === "emit" ? dispatchOrderQuery.isError : false;
  const error =
    mode === "edit" || mode === "emit" ? dispatchOrderQuery.error : null;

  // Mutations
  const createMutation = useCreateDispatchOrder();
  const updateMutation = useUpdateDispatchOrder();
  const emitMutation = useEmitDispatchOrder();

  const handleSubmit = async (
    data: CreateDispatchOrderData | UpdateDispatchOrderData
  ) => {
    // Data is already in server format, mapper handles the conversion

    if (mode === "emit") {
      if (!dispatchOrder) {
        throw new Error("Dispatch order not found");
      }

      // Then emit the dispatch order
      await emitMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
      });

      toast({
        title: "Dispatch order emitted successfully",
        description: "The dispatch order has been emitted successfully",
      });

      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
    } else if (mode === "edit") {
      if (!dispatchOrder) {
        throw new Error("Dispatch order not found");
      }

      await updateMutation.mutateAsync({
        sequence: dispatchOrder.DOGOrgSecuencia,
        data: data as UpdateDispatchOrderData,
      });

      toast({
        title: "Dispatch order updated successfully",
        description: "The dispatch order has been updated successfully",
      });

      router.push(`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`);
    } else {
      await createMutation.mutateAsync(data as CreateDispatchOrderData);

      toast({
        title: "Dispatch order created successfully",
        description: "The dispatch order has been created in draft state",
      });

      router.push("/dispatch-orders");
    }
  };

  const value: DispatchOrderFormContextValue = {
    mode,
    dispatchOrder: dispatchOrder ?? null,
    isLoading: isLoadingDispatchOrder,
    isSubmitting:
      createMutation.isPending ||
      updateMutation.isPending ||
      emitMutation.isPending,
    isError,
    error: error as Error | null,
    onSubmit: handleSubmit,
  };

  return (
    <DispatchOrderFormContext.Provider value={value}>
      {children}
    </DispatchOrderFormContext.Provider>
  );
}

export function useDispatchOrderFormContext() {
  const context = useContext(DispatchOrderFormContext);
  if (!context) {
    throw new Error(
      "useDispatchOrderFormContext must be used within DispatchOrderFormProvider"
    );
  }
  return context;
}
