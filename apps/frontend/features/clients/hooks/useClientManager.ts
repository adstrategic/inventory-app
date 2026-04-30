"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  clientFormSchema,
  type ClientFormData,
  type ActualizarClienteData,
  transformFromApiFormat,
} from "../schemas/client-form-schema";
import { useClientActions } from "./useClientActions";
import { useCliente } from "./useClients";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";

interface UseClientManagerOptions {
  onAfterSubmit?: () => void;
}

export function useClientManager(options?: UseClientManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [clientSequence, setClientSequence] = useState<number | null>(null);

  // === DATA FETCHING ===
  const {
    data: existingClient,
    isLoading: isLoadingClient,
    error: clientError,
  } = useCliente(clientSequence || 0, mode === "edit" && !!clientSequence);

  // === ACCIONES ===
  const actions = useClientActions();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: ClientFormData = {
    CNitCedula: "",
    CRazonSocial: "",
    CNombreCliente: "",
    CDireccion: "",
    CTelefono1: "",
    CTelefono2: null,
    CCorreo1: "",
    CCorreo2: null,
    CCiudadId: 0,
    CVendedorVId: 0,
    CDiasParaVencerFactura: 30,
    CRecordatorioPostVencido: 5,
    CCupoAutorizado: 0,
    CAbonos: 0,
    CFechaIngreso: new Date(),
  };

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Add this useEffect after the form declaration
  useEffect(() => {
    if (mode === "edit" && existingClient) {
      form.reset(transformFromApiFormat(existingClient));
    }
  }, [existingClient, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "client",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setClientSequence(null);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setClientSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setClientSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: ClientFormData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingClient) throw new Error("No client data loaded");

          await actions.handleUpdate(
            existingClient.CId,
            apiData as ActualizarClienteData
          );
        } else {
          await actions.handleCreate(apiData as ClientFormData);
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

    // Datos del cliente
    client: existingClient,
    isLoadingClient,
    clientError,

    // Formulario
    form,
    onSubmit,
    isMutating: actions.isMutating,
  };
}
