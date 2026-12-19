"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LoadingComponent } from "@/components/loading-component";
import { FormHeader, SingleDatePicker } from "@/components/forms";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { toDateOnly } from "@/lib/dateUtils";
import { usePeriodo } from "@/lib/context/periodo-context";
import { usePurchaseOrder } from "@/features/purchase-orders/hooks/usePurchaseOrders";
import type { ServerPurchaseOrder } from "@/features/purchase-orders/types/server-types";
import { purchaseOrderUtils } from "@/features/purchase-orders/services/purchase-order-api";
import { useRegisterPackageList } from "../hooks/usePackageLists";
import {
  createPackageListSchema,
  type PackageListFormData,
} from "../schemas/package-list-schema";
import type { RegisterPackageListLine } from "../services/package-list-api";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

/**
 * Registers a package list (physical reception) for an issued MAIN purchase
 * order. No costs here — the reception creates zero-cost inventory entries;
 * unit prices are set later when the supplier invoice is registered.
 */
export function PackageListForm({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);

  if (isLoading || !po) {
    return <LoadingComponent variant="dashboard" />;
  }

  if (po.POGTipo !== "MAIN" || po.POGEstado !== "ISSUED") {
    return (
      <div className="p-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          Package lists can only be registered for issued main purchase orders.
        </p>
        <Button onClick={() => router.push(`/purchase-orders/${secuencia}`)}>
          Back to purchase order
        </Button>
      </div>
    );
  }

  return <PackageListFormContent po={po} secuencia={secuencia} />;
}

function PackageListFormContent({
  po,
  secuencia,
}: {
  po: ServerPurchaseOrder;
  secuencia: number;
}) {
  const router = useRouter();
  const registerPackageList = useRegisterPackageList();

  // The reception date is the only date a user picks that lands on an inventory
  // movement, so the calendar has to offer exactly the days that are legal:
  //
  //  · not before the purchase order — goods cannot arrive before they were ordered;
  //  · not before the active period starts — the entries post to that period, and
  //    a closed month is never the active one, so this is what keeps inventory
  //    out of closed months;
  //  · not after today — stock that has not arrived yet cannot be received;
  //  · not after the active period ends, for the same posting reason.
  //
  // registrarPackageList re-checks all of it server-side.
  const {
    mes: periodoMes,
    ano: periodoAno,
    label: periodoLabel,
  } = usePeriodo();
  const purchaseOrderDate = po.POGFechaEmision ?? po.POGFechaCreado;
  const dateBounds = useMemo(() => {
    const year = 2000 + periodoAno;
    const periodoInicio = new Date(year, periodoMes - 1, 1);
    const periodoFin = new Date(year, periodoMes, 0);
    const today = toDateOnly(new Date());
    const poDate = toDateOnly(new Date(purchaseOrderDate));

    const minDate = poDate > periodoInicio ? poDate : periodoInicio;
    const maxDate = today < periodoFin ? today : periodoFin;

    // The range is empty when the active period has not started yet, or when
    // the order was placed after the period ended — no day is legal either way,
    // and the fix is to switch the working period rather than to pick a date.
    let unavailableReason: string | null = null;
    if (minDate > maxDate) {
      if (poDate > today) {
        unavailableReason = `This purchase order is dated ${formatearFecha(poDate)}, which is still in the future; goods cannot be received before the order was placed.`;
      } else if (periodoInicio > today) {
        unavailableReason = `${periodoLabel} has not started yet, so nothing can be received into it. Switch the working period to the month the goods arrived in.`;
      } else {
        unavailableReason = `This purchase order is dated ${formatearFecha(poDate)}, after ${periodoLabel} ended. Switch the working period to the month the goods arrived in.`;
      }
    }

    return {
      minDate,
      maxDate,
      hasValidRange: unavailableReason === null,
      unavailableReason,
      // Today when it is in range, otherwise the last legal day of the period.
      defaultDate: maxDate,
      periodoLabel,
    };
  }, [periodoMes, periodoAno, periodoLabel, purchaseOrderDate]);

  // Cumulative quantity already received per PO line across prior package lists.
  const receivedByPou = useMemo(() => {
    const map = new Map<number, number>();
    for (const pl of po.packageLists ?? []) {
      for (const u of pl.packageListU ?? []) {
        if (u.PLUPurchaseOrderUId != null) {
          map.set(
            u.PLUPurchaseOrderUId,
            (map.get(u.PLUPurchaseOrderUId) ?? 0) + Number(u.PLUCantidad),
          );
        }
      }
    }
    return map;
  }, [po.packageLists]);

  // Product lines of the PO (package lists are MAIN-only, service lines excluded).
  // Each carries its negotiated unit price: reception enters stock at that
  // price, so the weighted average is right from the moment goods arrive.
  const defaultLines = useMemo(() => {
    return (po.purchaseOrderU ?? [])
      .filter((item) => item.POUInvcaruniId != null)
      .map((item) => {
        const ordered =
          item.POUCantidad != null ? Number(item.POUCantidad) : null;
        const yaRecibido = receivedByPou.get(item.POUId) ?? 0;
        const restante =
          ordered != null ? Math.max(ordered - yaRecibido, 0) : null;
        const rawPrice =
          item.POUValorUnitario != null ? Number(item.POUValorUnitario) : null;
        return {
          POUId: item.POUId,
          descripcion: item.invcaruni?.CKDescripcion || item.POUDescripcion,
          cantidadPedida: ordered,
          yaRecibido,
          restante,
          vrUnitario:
            rawPrice != null && Number.isFinite(rawPrice) && rawPrice > 0
              ? rawPrice
              : null,
          included: true,
          receiveRemaining: restante != null,
          cantidadRecibida: restante,
        };
      });
  }, [po.purchaseOrderU, receivedByPou]);

  // Open price order: lines with no price can be received; they enter at a
  // temporary zero cost until the supplier invoice sets the real one.
  const openPrice = purchaseOrderUtils.isOpenPrice(po.POGTerminosNegociacion);

  const schema = useMemo(
    () => createPackageListSchema(dateBounds, { openPrice }),
    [dateBounds, openPrice],
  );

  const form = useForm<PackageListFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      PLGNro: "",
      // Today whenever today is a legal reception day; otherwise the last day
      // the active period allows, so the field never opens on a rejected date.
      PLGFechaRecepcion: dateBounds.defaultDate,
      PLGObservaciones: "",
      lineas: defaultLines,
    },
  });

  // The working period can be switched from the sidebar while this form is
  // open, which moves the legal range out from under the field. Pull the date
  // back inside it rather than leaving a value the schema will reject.
  useEffect(() => {
    if (!dateBounds.hasValidRange) return;
    const current = form.getValues("PLGFechaRecepcion");
    if (!current) return;
    const day = toDateOnly(new Date(current));
    if (day < dateBounds.minDate || day > dateBounds.maxDate) {
      form.setValue("PLGFechaRecepcion", dateBounds.defaultDate, {
        shouldValidate: form.formState.isSubmitted,
      });
    }
  }, [dateBounds, form]);

  const { fields } = useFieldArray({ control: form.control, name: "lineas" });
  const watchedLines = form.watch("lineas");

  // Root-level array error (e.g. "include at least one line"), reported by the
  // schema's superRefine at path ["lineas"].
  const lineasError = form.formState.errors.lineas as
    | { root?: { message?: string }; message?: string }
    | undefined;
  const lineasRootMessage = lineasError?.root?.message ?? lineasError?.message;

  const unpricedLines = (watchedLines ?? []).filter(
    (line) =>
      line?.included && (line.vrUnitario == null || line.vrUnitario <= 0),
  );
  // Stock enters at the PO price, so a line without one cannot be received —
  // unless the order is open price.
  const missingPriceLines = openPrice ? [] : unpricedLines;

  const receptionTotal = (watchedLines ?? []).reduce((sum, line, idx) => {
    if (!line?.included || line.vrUnitario == null) return sum;
    const qty = line.receiveRemaining
      ? (fields[idx]?.restante ?? 0)
      : (line.cantidadRecibida ?? 0);
    return sum + line.vrUnitario * qty;
  }, 0);

  const onSubmit = async (values: PackageListFormData) => {
    const lineas: RegisterPackageListLine[] = values.lineas
      .filter((line) => line.included)
      .map((line) => ({
        POUId: line.POUId,
        cantidad: Number(
          line.receiveRemaining ? line.restante : line.cantidadRecibida,
        ),
      }));

    try {
      const packageList = await registerPackageList.mutateAsync({
        secuencia,
        data: {
          PLGNro: values.PLGNro,
          PLGFechaRecepcion: values.PLGFechaRecepcion.toISOString(),
          PLGObservaciones: values.PLGObservaciones || null,
          lineas,
        },
      });
      toast.success(
        `Package list #${packageList.PLGNro} registered — inventory received and costed, pending invoice`,
      );
      router.push(`/purchase-orders/${secuencia}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to register package list");
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <FormHeader
        title={`Register package list — PO #${po.POGNro}`}
        description={
          openPrice
            ? "Record the goods that physically arrived. This is an open price order: lines with no price enter stock at a temporary zero cost and stay out of the average cost until the supplier invoice sets the price."
            : "Record the goods that physically arrived. Stock enters at the price negotiated on the purchase order, so the average cost is updated right away. The supplier invoice later confirms that price — or corrects it."
        }
        backHref={`/purchase-orders/${secuencia}`}
        backLabel="Back to purchase order"
      />
      <Separator />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Reception details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {dateBounds.unavailableReason && (
                <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {dateBounds.unavailableReason}
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="PLGNro"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Package list number *</FormLabel>
                      <FormControl>
                        {/* Free text: packing-list numbers on the physical
                            document are often alphanumeric. */}
                        <Input
                          type="text"
                          maxLength={50}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                          placeholder="From the physical document"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="PLGFechaRecepcion"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Reception date *</FormLabel>
                      <FormControl>
                        <SingleDatePicker
                          value={field.value}
                          onChange={field.onChange}
                          disabled={!dateBounds.hasValidRange}
                          fromDate={dateBounds.minDate}
                          toDate={dateBounds.maxDate}
                          defaultMonth={dateBounds.maxDate}
                        />
                      </FormControl>
                      {dateBounds.hasValidRange && (
                        <p className="text-xs text-muted-foreground">
                          {formatearFecha(dateBounds.minDate)} –{" "}
                          {formatearFecha(dateBounds.maxDate)} · within{" "}
                          {periodoLabel}
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="PLGObservaciones"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Optional"
                        maxLength={255}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Items received</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lineasRootMessage && (
                <p className="text-sm font-medium text-destructive">
                  {lineasRootMessage}
                </p>
              )}
              {missingPriceLines.length > 0 && (
                <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {missingPriceLines.length} selected line
                  {missingPriceLines.length === 1 ? " has" : "s have"} no unit
                  price on the purchase order. Stock is received at that price,
                  so set it on the purchase order before receiving — items stay
                  editable until this order&apos;s first package list.
                </p>
              )}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Include</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Ordered</TableHead>
                    <TableHead className="text-right">
                      Already received
                    </TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead className="text-center">
                      Receive remaining
                    </TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Unit cost</TableHead>
                    <TableHead className="text-right">Line total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-6">
                        This purchase order has no product lines
                      </TableCell>
                    </TableRow>
                  ) : (
                    fields.map((row, idx) => {
                      const watched = watchedLines?.[idx];
                      const included = watched?.included ?? row.included;
                      const receiveRemaining =
                        watched?.receiveRemaining ?? row.receiveRemaining;
                      const currentQty = receiveRemaining
                        ? row.restante
                        : (watched?.cantidadRecibida ?? row.cantidadRecibida);
                      const overRemaining =
                        row.restante != null &&
                        currentQty != null &&
                        currentQty > row.restante;
                      return (
                        <TableRow
                          key={row.id}
                          className={included ? "" : "opacity-50"}
                        >
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`lineas.${idx}.included`}
                              render={({ field }) => (
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={(checked) =>
                                    field.onChange(Boolean(checked))
                                  }
                                />
                              )}
                            />
                          </TableCell>
                          <TableCell>{row.descripcion}</TableCell>
                          <TableCell className="text-right">
                            {row.cantidadPedida ?? "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            {row.yaRecibido}
                          </TableCell>
                          <TableCell className="text-right">
                            {row.restante ?? "—"}
                          </TableCell>
                          <TableCell className="text-center">
                            <FormField
                              control={form.control}
                              name={`lineas.${idx}.receiveRemaining`}
                              render={({ field }) => (
                                <Checkbox
                                  disabled={!included || row.restante == null}
                                  checked={field.value}
                                  onCheckedChange={(checked) => {
                                    field.onChange(Boolean(checked));
                                    if (checked) {
                                      form.setValue(
                                        `lineas.${idx}.cantidadRecibida`,
                                        row.restante,
                                      );
                                    }
                                  }}
                                />
                              )}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name={`lineas.${idx}.cantidadRecibida`}
                              render={({ field }) => (
                                <FormItem className="flex flex-col items-end gap-1">
                                  <FormControl>
                                    {/* <Input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      className="w-24 ml-auto"
                                      disabled={!included || receiveRemaining}
                                      value={
                                        receiveRemaining
                                          ? (row.restante ?? "")
                                          : (field.value ?? "")
                                      }
                                      onChange={(e) =>
                                        field.onChange(
                                          e.target.value === ""
                                            ? null
                                            : Number(e.target.value),
                                        )
                                      }
                                    /> */}
                                    <NumericFormat
                                      className="w-24 ml-auto"
                                      value={
                                        receiveRemaining
                                          ? (row.restante ?? "")
                                          : (field.value ?? "")
                                      }
                                      onValueChange={(values) => {
                                        // null, not undefined: RHF falls back to
                                        // the line's default (restante) on undefined.
                                        field.onChange(values.floatValue ?? null);
                                      }}
                                      disabled={!included || receiveRemaining}
                                      placeholder="0,00"
                                      thousandSeparator="."
                                      decimalSeparator=","
                                      decimalScale={2}
                                      customInput={Input}
                                      {...numericFormatSelectAllIfZero(
                                        receiveRemaining
                                          ? (row.restante ?? "")
                                          : (field.value ?? ""),
                                      )}
                                    />
                                  </FormControl>
                                  {overRemaining && (
                                    <span className="text-xs text-amber-600">
                                      More than remaining
                                    </span>
                                  )}
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          {/* Read-only: the cost comes from the purchase order.
                              Change it there, before the first reception. */}
                          <TableCell className="text-right">
                            {row.vrUnitario != null ? (
                              formatearMoneda(row.vrUnitario)
                            ) : openPrice ? (
                              <span className="text-xs text-muted-foreground">
                                Open price
                              </span>
                            ) : (
                              <span className="text-xs text-destructive">
                                No price on PO
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {row.vrUnitario != null && currentQty != null
                              ? formatearMoneda(row.vrUnitario * currentQty)
                              : "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>

              <div className="flex justify-end gap-6 pt-2 text-sm font-medium">
                <span>Reception total</span>
                {/* Unknown while any received line has no price yet. */}
                <span>
                  {unpricedLines.length > 0
                    ? "—"
                    : formatearMoneda(receptionTotal)}
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/purchase-orders/${secuencia}`)}
              disabled={registerPackageList.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                registerPackageList.isPending ||
                missingPriceLines.length > 0 ||
                !dateBounds.hasValidRange
              }
              className="min-w-[180px]"
            >
              {registerPackageList.isPending
                ? "Registering..."
                : "Register package list"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
