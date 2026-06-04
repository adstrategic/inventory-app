"use client";

import { useMemo, useState } from "react";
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
import type { TipoMovimiento } from "@/features/movement-types";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";
import { usePeriodo } from "@/lib/context/periodo-context";

interface UseMovementManagerOptions {
  onAfterSubmit?: () => void;
}

export function useMovementManager(options?: UseMovementManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTipoMovimiento, setSelectedTipoMovimiento] =
    useState<TipoMovimiento | null>(null);

  // === ACCIONES ===
  const actions = useMovementActions();
  const { mes: periodoMes, ano: periodoAno } = usePeriodo();
  const { data: tiposMovimiento, isLoading: isLoadingTiposMovimiento } =
    useMovementTypes();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: DefaultValues<MovementFormData> = {
    grupoNro: undefined,
    modoSalida: "automatico",
    MVFecha: new Date(),
    MVClienteId: undefined,
    MVProveedorId: undefined,
    MVLote: undefined,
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

  const schema = useMemo(
    () => createMovementFormSchema(selectedTipoMovimiento, periodoMes, periodoAno),
    [selectedTipoMovimiento, periodoMes, periodoAno],
  );

  const form = useForm<MovementFormData>({
    resolver: zodResolver(schema),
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
    const today = new Date();
    const periodoYear = 2000 + periodoAno;
    const isCurrentPeriod =
      periodoMes === today.getMonth() + 1 && periodoYear === today.getFullYear();
    const defaultFecha = isCurrentPeriod
      ? today
      : new Date(periodoYear, periodoMes, 0); // last day of period month
    form.reset({ ...defaultValues, MVFecha: defaultFecha });
    setSelectedTipoMovimiento(null);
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
            Boolean(linea.MVLote?.trim()) &&
            typeof linea.MVLoteNroDocumento === "string" &&
            linea.MVLoteNroDocumento.trim().length > 0;
          return {
            MVTipoMovimientoId: data.MVTipoMovimientoId,
            almacenId: data.almacenId,
            ciudadId: data.ciudadId,
            MVProveedorId: data.MVProveedorId,
            MVClienteId: data.MVClienteId,
            MVFecha: data.MVFecha,
            MVNroDocumento: data.MVNroDocumento,
            MVEsCostoTemporalCero: data.MVEsCostoTemporalCero ?? false,
            modoSalida: data.modoSalida ?? "automatico",
            MVDescuento: data.MVDescuento ?? 0,
            MVImpuesto: data.MVImpuesto ?? 0,
            invcaruniId: linea.invcaruniId,
            MVCantidad: linea.MVCantidad,
            MVCostoPrecio: linea.MVCostoPrecio,
            MVLote: data.MVLote ?? linea.MVLote,
            MVLoteNroDocumento: data.MVLote
              ? data.MVNroDocumento
              : linea.MVLoteNroDocumento,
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

    // Tipo de movimiento seleccionado (single source of truth)
    selectedTipoMovimiento,
    onTipoMovimientoSelect: setSelectedTipoMovimiento,

    // Estados de tipos de movimiento
    isLoadingTiposMovimiento,
    hasTiposMovimiento:
      tiposMovimiento?.data && tiposMovimiento.data.length > 0,
  };
}
