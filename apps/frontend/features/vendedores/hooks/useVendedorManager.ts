"use client";

// React
import { useEffect, useState } from "react";

// React Hook Form
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// Types
import {
  vendedorFormSchema,
  type CreateVendedorData,
  type UpdateVendedorData,
} from "../schemas/vendedor-form-schema";

// Hooks
import { useVendedorActions } from "./useVendedorActions";
import { useVendedor } from "./useVendedores";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";

import { transformFromApiFormat } from "../lib/utils";

interface UseVendedorManagerOptions {
  onAfterSubmit?: () => void;
}

export function useVendedorManager(options?: UseVendedorManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [vendedorSequence, setVendedorSequence] = useState<number | null>(null);

  // === DATA FETCHING ===
  const {
    data: existingVendedor,
    isLoading: isLoadingVendedor,
    error: vendedorError,
  } = useVendedor(vendedorSequence || 0, mode === "edit" && !!vendedorSequence);

  // === ACCIONES ===
  const actions = useVendedorActions();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: CreateVendedorData = {
    VNombre: "",
    VCorreo: "",
    VTelefono: "",
    VNitCedula: "",
  };

  const form = useForm<CreateVendedorData>({
    resolver: zodResolver(vendedorFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Add this useEffect after the form declaration
  useEffect(() => {
    if (mode === "edit" && existingVendedor) {
      form.reset(transformFromApiFormat(existingVendedor));
    }
  }, [existingVendedor, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "vendor",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setVendedorSequence(null);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setVendedorSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setVendedorSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: CreateVendedorData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingVendedor) throw new Error("No vendor data loaded");

          await actions.handleUpdate(
            existingVendedor.VId,
            apiData as UpdateVendedorData
          );
        } else {
          await actions.handleCreate(apiData as CreateVendedorData);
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

    // Datos del vendedor
    vendedor: existingVendedor,
    isLoadingVendedor,
    vendedorError,

    // Formulario
    form,
    onSubmit,
    isMutating: actions.isMutating,
  };
}
