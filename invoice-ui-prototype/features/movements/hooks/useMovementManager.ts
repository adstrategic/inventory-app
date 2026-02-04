"use client";

import { useState, useMemo, useEffect } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createMovementFormSchema,
  type MovementFormData,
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
    MVCantidad: 0,
    MVCostoPrecio: 0,
    MVCostoSalida: 0,
    MVDescuento: 0,
    MVImpuesto: 0,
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

  // Envío del formulario
  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        // Determinar si es salida
        const tipoMovimientoSeleccionado = tiposMovimiento?.data?.find(
          (tipo) => tipo.TId === data.MVTipoMovimientoId,
        );
        const esSalida = tipoMovimientoSeleccionado?.TTipo === 2;

        // Calcular cantidad total si es salida manual
        const cantidadTotal =
          esSalida && data.modoSalida === "manual" && data.lotesManual
            ? data.lotesManual.reduce((sum, lote) => sum + lote.cantidad, 0)
            : data.MVCantidad || 0;

        const mvFechaToSend = combineDateWithCurrentTimeUTC(data.MVFecha);

        const movimientoData: MovementFormData = {
          MVTipoMovimientoId: data.MVTipoMovimientoId,
          MVLote: data.MVLote || 0, // 0 si es salida manual
          MVProveedorId: data.MVProveedorId || 0,
          MVClienteId: data.MVClienteId || 0,
          MVFecha: mvFechaToSend,
          MVPedido: data.MVPedido,
          MVNroDocumento: data.MVNroDocumento,
          MVCantidad: cantidadTotal,
          MVCostoPrecio: data.MVCostoPrecio,
          MVCostoSalida: data.MVCostoSalida,
          MVDescuento: data.MVDescuento,
          MVImpuesto: data.MVImpuesto,
          MVEsCostoTemporalCero: !esSalida ? data.MVEsCostoTemporalCero : false,
          modoSalida: esSalida ? data.modoSalida : "automatico",
          lotesManual:
            esSalida && data.modoSalida === "manual"
              ? data.lotesManual
              : undefined,

          invcaruniId: data.invcaruniId,
          almacenId: data.almacenId,
          ciudadId: data.ciudadId,
        };

        console.log("movimientoData", movimientoData);
        await actions.handleCrearMovimiento(movimientoData);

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
