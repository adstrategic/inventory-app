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
import { Trash2 } from "lucide-react";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { LotSelector as SharedLotSelector } from "@/components/shared/selectors/LotSelector";
import { NumericFormat } from "react-number-format";
import type { MovementFormData } from "../schemas/movement-form-schema";
import { useUltimoLote } from "../hooks/useMovements";
import { useCostoPromedio } from "../hooks/useCostoPromedio";

interface MovementLineRowProps {
  control: Control<MovementFormData>;
  setValue: UseFormSetValue<MovementFormData>;
  index: number;
  almacenId: number | undefined;
  ciudadId: number | undefined;
  nroDocumento: string;
  esCostoTemporalCero: boolean;
  esSalida: boolean;
  modoSalida: "automatico" | "manual";
  onRemove: () => void;
  isLoading?: boolean;
}

export function MovementLineRow({
  control,
  setValue,
  index,
  almacenId,
  ciudadId,
  nroDocumento,
  esCostoTemporalCero,
  esSalida,
  modoSalida,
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

  const { data: ultimoLoteData, isLoading: loadingUltimoLote } = useUltimoLote({
    productoId: productoId && productoId > 0 ? productoId : undefined,
    almacenId,
    nroDocumento:
      nroDocumento && nroDocumento.trim().length > 0 ? nroDocumento : undefined,
    enabled:
      !esSalida &&
      !!productoId &&
      !!almacenId &&
      !!nroDocumento &&
      nroDocumento.trim().length > 0,
  });

  const { costoPromedio } = useCostoPromedio({
    productoId: productoId && productoId > 0 ? productoId : undefined,
    almacenId,
  });

  // Distinct product IDs in order of first appearance — so same product gets same offset, different products get different lots (nothing is created until submit)
  const distinctProductIdsInOrder = useMemo(() => {
    if (!lineas) return [];
    const seen = new Set<number>();
    const order: number[] = [];
    for (const l of lineas) {
      const id = l.invcaruniId;
      if (id != null && id > 0 && !seen.has(id)) {
        seen.add(id);
        order.push(id);
      }
    }
    return order;
  }, [lineas]);

  const productOffset = useMemo(() => {
    if (!productoId || productoId <= 0) return 0;
    const idx = distinctProductIdsInOrder.indexOf(productoId);
    return idx >= 0 ? idx : 0;
  }, [productoId, distinctProductIdsInOrder]);

  // Same product → same suggested lot; different products → different lots (offset by distinct-product index so we don't suggest the same lot until submit)
  const suggestedLote =
    ultimoLoteData && productoId && productoId > 0
      ? ultimoLoteData.ultimoLote + 1 + productOffset
      : null;

  // Lots already selected in other rows (same product) — exclude from manual exit selector
  const excludedLots = useMemo(() => {
    if (!lineas || !productoId || productoId <= 0) return [];
    return lineas
      .filter(
        (l, i) =>
          i !== index &&
          l.invcaruniId === productoId &&
          l.MVLote != null &&
          l.MVLoteNroDocumento?.trim(),
      )
      .map((l) => ({
        lote: l.MVLote!,
        nroDocumento: l.MVLoteNroDocumento!.trim(),
      }));
  }, [lineas, index, productoId]);

  useEffect(() => {
    if (
      !esSalida &&
      suggestedLote != null &&
      productoId &&
      almacenId &&
      nroDocumento?.trim()
    ) {
      setValue(`lineas.${index}.MVLote`, suggestedLote);
    }
  }, [
    suggestedLote,
    productoId,
    almacenId,
    nroDocumento,
    index,
    setValue,
    esSalida,
  ]);

  const showLotColumn = !esSalida;
  const showManualLotSelector = esSalida && modoSalida === "manual";

  const lotFieldValue =
    mvlote != null && mvlote > 0 && mvloteNroDocumento?.trim()
      ? { lote: mvlote, nroDocumento: mvloteNroDocumento.trim() }
      : undefined;

  return (
    <TableRow>
      <TableCell>
        <FormField
          control={control}
          name={`lineas.${index}.invcaruniId`}
          render={({ field }) => (
            <ProductoSelector
              field={field}
              initialProduct={null}
              excludeParentsWithVariants={true}
            />
          )}
        />
      </TableCell>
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
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>
      <TableCell>
        <FormField
          control={control}
          name={`lineas.${index}.MVCostoPrecio`}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <NumericFormat
                  value={field.value ?? ""}
                  onValueChange={(values) => {
                    if (!esCostoTemporalCero) {
                      field.onChange(values.floatValue);
                    }
                  }}
                  readOnly={!esSalida && esCostoTemporalCero}
                  disabled={(!esSalida && esCostoTemporalCero) || isLoading}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  prefix="$"
                  customInput={Input}
                  className="w-32"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>
      {showLotColumn && (
        <TableCell>
          <FormField
            control={control}
            name={`lineas.${index}.MVLote`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    placeholder={
                      loadingUltimoLote
                        ? "..."
                        : suggestedLote != null
                          ? `Suggested: ${suggestedLote}`
                          : "Lot"
                    }
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isLoading}
                    className="w-20"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </TableCell>
      )}
      {showManualLotSelector && (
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
      )}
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
    </TableRow>
  );
}
