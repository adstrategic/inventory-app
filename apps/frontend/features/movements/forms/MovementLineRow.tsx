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

  // Inventory adjustments always have cost = 0
  useEffect(() => {
    if (esAjusteInventario) {
      setValue(`lineas.${index}.MVCostoPrecio`, 0);
    }
  }, [esAjusteInventario, index, setValue]);

  const showManualLotSelector = esSalida && modoSalida === "manual";

  const lotStr = mvlote?.trim() ?? "";
  const lotFieldValue =
    lotStr.length > 0 && mvloteNroDocumento?.trim()
      ? { lote: lotStr, nroDocumento: mvloteNroDocumento.trim() }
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
              paisId={paisId}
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
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>
      {!esAjusteInventario && (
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
                    {...numericFormatSelectAllIfZero(field.value)}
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
