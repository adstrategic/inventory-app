"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  almacenFormSchema,
  type AlmacenFormData,
  type ActualizarAlmacenData,
  transformFromApiFormat,
} from "../schemas/almacen-form-schema";
import { useAlmacenActions } from "./useAlmacenActions";
import { useAlmacen } from "./useAlmacenes";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";

interface UseAlmacenManagerOptions {
  onAfterSubmit?: () => void;
}

export function useAlmacenManager(options?: UseAlmacenManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [almacenSequence, setAlmacenSequence] = useState<number | null>(null);

  // === DATA FETCHING ===
  const {
    data: existingAlmacen,
    isLoading: isLoadingAlmacen,
    error: almacenError,
  } = useAlmacen(almacenSequence || 0, mode === "edit" && !!almacenSequence);

  // === ACCIONES ===
  const actions = useAlmacenActions();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: AlmacenFormData = {
    ALCiudadId: 0,
    ALNombre: "",
    ALResponsable: "",
    ALDireccion: "",
    ALTelefono: "",
  };

  const form = useForm<AlmacenFormData>({
    resolver: zodResolver(almacenFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Add this useEffect after the form declaration
  useEffect(() => {
    if (mode === "edit" && existingAlmacen) {
      form.reset(transformFromApiFormat(existingAlmacen));
    }
  }, [existingAlmacen, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "warehouse",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setAlmacenSequence(null);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setAlmacenSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setAlmacenSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: AlmacenFormData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingAlmacen) throw new Error("No warehouse data loaded");

          await actions.handleUpdate(
            existingAlmacen.ALId,
            apiData as ActualizarAlmacenData
          );
        } else {
          await actions.handleCreate(apiData as AlmacenFormData);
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

    // Datos del almacén
    almacen: existingAlmacen,
    isLoadingAlmacen,
    almacenError,

    // Formulario
    form,
    onSubmit,
    isMutating: actions.isMutating,
  };
}
