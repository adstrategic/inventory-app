"use client";

import { useEffect, useMemo } from "react";
import { Control, UseFormSetValue, useWatch } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { TableCell, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useCostoPromedio } from "../hooks/useCostoPromedio";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { LotSelector as SharedLotSelector } from "@/components/shared/selectors/LotSelector";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";
import type { MovementFormData } from "../schemas/movement-form-schema";

interface MovementLineRowProps {
  control: Control<MovementFormData>;
  setValue: UseFormSetValue<MovementFormData>;
  index: number;
  almacenId: number | undefined;
  esCostoTemporalCero: boolean;
  esSalida: boolean;
  modoSalida: "automatico" | "manual";
  paisId?: number;
  esAjusteInventario?: boolean;
  /** Quality-loss exit: single obligatory lot, no price column (cost = catalog average). */
  esPerdidaCalidad?: boolean;
  onRemove: () => void;
  isLoading?: boolean;
}

export function MovementLineRow({
  control,
  setValue,
  index,
  almacenId,
  esCostoTemporalCero,
  esSalida,
  modoSalida,
  paisId,
  esAjusteInventario = false,
  esPerdidaCalidad = false,
  onRemove,
  isLoading = false,
}: MovementLineRowProps) {
  const lineas = useWatch({ control, name: "lineas" });
  const productoId = useWatch({
    control,
    name: `lineas.${index}.invcaruniId`,
  });
  const mvlote = useWatch({
    control,
    name: `lineas.${index}.MVLote`,
  });
  const mvloteNroDocumento = useWatch({
    control,
    name: `lineas.${index}.MVLoteNroDocumento`,
  });

  // Lots already selected in other rows (same product) — exclude from manual exit selector
  const excludedLots = useMemo(() => {
    if (!lineas || !productoId || productoId <= 0) return [];
    return lineas
      .filter(
        (l, i) =>
          i !== index &&
          l.invcaruniId === productoId &&
          Boolean(l.MVLote?.trim()) &&
          Boolean(l.MVLoteNroDocumento?.trim()),
      )
      .map((l) => ({
        lote: l.MVLote!.trim(),
        nroDocumento: l.MVLoteNroDocumento!.trim(),
      }));
  }, [lineas, index, productoId]);

  const shouldFetchAvgCost =
    esAjusteInventario && productoId > 0 && (almacenId ?? 0) > 0;

  const { costoPromedio, isLoading: isLoadingCosto } = useCostoPromedio({
    productoId: shouldFetchAvgCost ? productoId : 0,
    almacenId: shouldFetchAvgCost ? (almacenId ?? 0) : 0,
  });

  const showAdjustmentCostInput =
    esAjusteInventario &&
    productoId > 0 &&
    (almacenId ?? 0) > 0 &&
    !isLoadingCosto &&
    costoPromedio === 0;

  // For adjustments: sync _hasAvgCost and force MVCostoPrecio=0 only when avg cost exists
  useEffect(() => {
    if (!esAjusteInventario) return;
    if (!productoId || productoId <= 0 || !almacenId || almacenId <= 0) {
      setValue(`lineas.${index}.MVCostoPrecio`, 0);
      setValue(`lineas.${index}._hasAvgCost`, false);
      return;
    }
    if (isLoadingCosto) return;
    setValue(`lineas.${index}._hasAvgCost`, costoPromedio > 0);
    if (costoPromedio > 0) {
      setValue(`lineas.${index}.MVCostoPrecio`, 0);
    }
  }, [esAjusteInventario, productoId, almacenId, costoPromedio, isLoadingCosto, index, setValue]);

  const showManualLotSelector =
    esSalida && (modoSalida === "manual" || esPerdidaCalidad);

  const lotStr = mvlote?.trim() ?? "";
  const lotFieldValue =
    lotStr.length > 0 && mvloteNroDocumento?.trim()
      ? { lote: lotStr, nroDocumento: mvloteNroDocumento.trim() }
      : undefined;

  const productCell = (
    <TableCell>
      <FormField
        control={control}
        name={`lineas.${index}.invcaruniId`}
        render={({ field }) => (
          <ProductoSelector
            field={field}
            initialProduct={null}
            paisId={paisId}
          />
        )}
      />
    </TableCell>
  );

  const quantityCell = (
    <TableCell>
      <FormField
        control={control}
        name={`lineas.${index}.MVCantidad`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <NumericFormat
                value={field.value}
                onValueChange={(values) => {
                  field.onChange(values.floatValue);
                }}
                placeholder="0,00"
                disabled={isLoading}
                thousandSeparator="."
                decimalSeparator=","
                decimalScale={2}
                customInput={Input}
                className="w-24"
                {...numericFormatSelectAllIfZero(field.value)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </TableCell>
  );

  const priceCell = (
    <TableCell>
      {esAjusteInventario && productoId > 0 && (almacenId ?? 0) > 0 && isLoadingCosto ? (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      ) : (!esAjusteInventario || showAdjustmentCostInput) ? (
        <FormField
          control={control}
          name={`lineas.${index}.MVCostoPrecio`}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <NumericFormat
                  value={field.value ?? ""}
                  onValueChange={(values) => {
                    if (esAjusteInventario || !esCostoTemporalCero) {
                      field.onChange(values.floatValue);
                    }
                  }}
                  readOnly={!esAjusteInventario && !esSalida && esCostoTemporalCero}
                  disabled={(!esAjusteInventario && !esSalida && esCostoTemporalCero) || isLoading}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  prefix="$"
                  customInput={Input}
                  className="w-32"
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}
    </TableCell>
  );

  const lotCell = showManualLotSelector ? (
    <TableCell colSpan={2}>
      <SharedLotSelector
        field={{
          value: lotFieldValue,
          onChange: (value) => {
            if (value) {
              setValue(`lineas.${index}.MVLote`, value.lote);
              setValue(
                `lineas.${index}.MVLoteNroDocumento`,
                value.nroDocumento,
              );
            } else {
              setValue(`lineas.${index}.MVLote`, undefined);
              setValue(`lineas.${index}.MVLoteNroDocumento`, undefined);
            }
          },
        }}
        productoId={productoId && productoId > 0 ? productoId : undefined}
        almacenId={almacenId}
        excludedLots={excludedLots}
        disabled={isLoading}
      />
    </TableCell>
  ) : null;

  const removeCell = (
    <TableCell className="w-12">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        disabled={isLoading}
        aria-label="Remove line"
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </TableCell>
  );

  return (
    <TableRow>
      {productCell}
      {esPerdidaCalidad ? (
        // Quality loss: product, lot, quantity (no price column).
        <>
          {lotCell}
          {quantityCell}
        </>
      ) : (
        <>
          {quantityCell}
          {priceCell}
          {lotCell}
        </>
      )}
      {removeCell}
    </TableRow>
  );
}
