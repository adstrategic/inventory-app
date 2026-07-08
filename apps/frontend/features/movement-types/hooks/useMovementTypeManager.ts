"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  movementTypeFormSchema,
  type MovementTypeFormData,
  type ActualizarMovementTypeData,
  transformFromApiFormat,
} from "../schemas/movement-type-schema";
import { useMovementTypeActions } from "./useMovementTypeActions";
import { useMovementType } from "./useMovementTypes";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";

interface UseMovementTypeManagerOptions {
  onAfterSubmit?: () => void;
}

export function useMovementTypeManager(options?: UseMovementTypeManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [movementTypeSequence, setMovementTypeSequence] = useState<
    number | null
  >(null);

  // === DATA FETCHING ===
  const {
    data: existingMovementType,
    isLoading: isLoadingMovementType,
    error: movementTypeError,
  } = useMovementType(
    movementTypeSequence || 0,
    mode === "edit" && !!movementTypeSequence
  );

  // === ACCIONES ===
  const actions = useMovementTypeActions();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: MovementTypeFormData = {
    TTipo: 1,
    TClase: 0,
    TDescripcion: "",
    TAbreviatura: "",
    TAfecta: true,
    TPedido: false,
    TFactura: false,
    TProv: false,
    TCliente: false,
    TRequiere: false,
    TRecalcular: false,
    TAjusteInventario: false,
    TProposito: undefined,
  };

  const form = useForm<MovementTypeFormData>({
    resolver: zodResolver(movementTypeFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Add this useEffect after the form declaration
  useEffect(() => {
    if (mode === "edit" && existingMovementType) {
      form.reset(transformFromApiFormat(existingMovementType));
    }
  }, [existingMovementType, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "movement type",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setMovementTypeSequence(null);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setMovementTypeSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setMovementTypeSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: MovementTypeFormData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingMovementType) throw new Error("No movement type data loaded");

          await actions.handleUpdate(
            existingMovementType.TId,
            apiData as ActualizarMovementTypeData
          );
        } else {
          await actions.handleCreate(apiData as MovementTypeFormData);
        }

        close(); // Cerrar modal tras éxito
        options?.onAfterSubmit?.();
      } catch (error) {
        handleErrorWithToast(error);
      }
    },
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    }
  );

  return {
    // Modal Formulario
    isOpen,
    mode,
    openCreate,
    openEdit,
    close,

    // Datos del tipo de movimiento
    movementType: existingMovementType,
    isLoadingMovementType,
    movementTypeError,

    // Formulario
    form,
    onSubmit,
    isMutating: actions.isMutating,
  };
}
