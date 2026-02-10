"use client";

import { useState } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createMovementFormSchema,
  type MovementFormData,
  type MovementFormDataSingle,
} from "../schemas/movement-form-schema";
import { useMovementActions } from "./useMovementActions";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { useMovementTypes } from "@/features/movement-types";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";

interface UseMovementManagerOptions {
  onAfterSubmit?: () => void;
}

export function useMovementManager(options?: UseMovementManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);

  // === ACCIONES ===
  const actions = useMovementActions();
  const { data: tiposMovimiento, isLoading: isLoadingTiposMovimiento } =
    useMovementTypes();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: DefaultValues<MovementFormData> = {
    modoSalida: "automatico",
    MVFecha: new Date(),
    MVClienteId: undefined,
    MVProveedorId: undefined,
    MVDescuento: 0,
    MVImpuesto: 0,
    lineas: [
      {
        invcaruniId: 0,
        MVCantidad: 0,
        MVCostoPrecio: 0,
        MVLote: undefined,
        MVLoteNroDocumento: undefined,
      },
    ],
  };

  // Crear schema dinámicamente con validaciones condicionales
  const schema = tiposMovimiento?.data
    ? createMovementFormSchema(tiposMovimiento.data)
    : undefined;

  const form = useForm<MovementFormData>({
    resolver: schema ? zodResolver(schema) : undefined,
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Hooks de utilidad para el formulario
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "movement",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    form.reset(defaultValues);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
  };

  // Envío del formulario: build one full movement DTO per line and call bulk once
  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const lineasForm = data.lineas ?? [];
        const lineas: MovementFormDataSingle[] = lineasForm.map((linea) => {
          const isManualExit = data.modoSalida === "manual";
          const useSingleLot =
            isManualExit &&
            (linea.MVLote ?? 0) > 0 &&
            typeof linea.MVLoteNroDocumento === "string" &&
            linea.MVLoteNroDocumento.trim().length > 0;
          return {
            MVTipoMovimientoId: data.MVTipoMovimientoId,
            almacenId: data.almacenId,
            ciudadId: data.ciudadId,
            MVProveedorId: data.MVProveedorId,
            MVClienteId: data.MVClienteId,
            MVFecha: data.MVFecha,
            MVPedido: data.MVPedido,
            MVNroDocumento: data.MVNroDocumento,
            MVEsCostoTemporalCero: data.MVEsCostoTemporalCero ?? false,
            modoSalida: data.modoSalida ?? "automatico",
            MVDescuento: data.MVDescuento ?? 0,
            MVImpuesto: data.MVImpuesto ?? 0,
            invcaruniId: linea.invcaruniId,
            MVCantidad: linea.MVCantidad,
            MVCostoPrecio: linea.MVCostoPrecio,
            MVLote: linea.MVLote,
            MVLoteNroDocumento: linea.MVLoteNroDocumento,
            lotesManual: useSingleLot ? undefined : linea.lotesManual,
          };
        });

        await actions.handleCrearMovimientosBulk({ lineas });

        close();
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
    },
  );

  return {
    // Modal Formulario
    isOpen,
    openCreate,
    close,

    // Formulario
    form,
    onSubmit,
    isMutating: actions.isCreating,

    // Estados de tipos de movimiento
    isLoadingTiposMovimiento,
    hasTiposMovimiento:
      tiposMovimiento?.data && tiposMovimiento.data.length > 0,
    tiposMovimiento: tiposMovimiento?.data,
  };
}
