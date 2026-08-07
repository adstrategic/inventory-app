"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Calendar as CalendarIcon } from "lucide-react";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LoadingComponent } from "@/components/loading-component";
import { FormHeader } from "@/components/forms";
import { cn, formatearFecha, formatearMoneda } from "@/lib/utils";
import { usePeriodo } from "@/lib/context/periodo-context";
import { usePurchaseOrder } from "@/features/purchase-orders/hooks/usePurchaseOrders";
import type { ServerPurchaseOrder } from "@/features/purchase-orders/types/server-types";
import { useRegisterPackageList } from "../hooks/usePackageLists";
import {
  packageListSchema,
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

  // Bound the reception-date picker to the active accounting period.
  const { mes: periodoMes, ano: periodoAno } = usePeriodo();
  const periodoBounds = useMemo(() => {
    const year = 2000 + periodoAno;
    const monthIdx = periodoMes - 1;
    return {
      fromDate: new Date(year, monthIdx, 1),
      toDate: new Date(year, periodoMes, 0),
      defaultMonth: new Date(year, monthIdx, 1),
    };
  }, [periodoMes, periodoAno]);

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

  const form = useForm<PackageListFormData>({
    resolver: zodResolver(packageListSchema),
    defaultValues: {
      PLGNro: "",
      PLGFechaRecepcion: new Date(),
      PLGObservaciones: "",
      lineas: defaultLines,
    },
  });

  const { fields } = useFieldArray({ control: form.control, name: "lineas" });
  const watchedLines = form.watch("lineas");

  // Root-level array error (e.g. "include at least one line"), reported by the
  // schema's superRefine at path ["lineas"].
  const lineasError = form.formState.errors.lineas as
    | { root?: { message?: string }; message?: string }
    | undefined;
  const lineasRootMessage = lineasError?.root?.message ?? lineasError?.message;

  // Stock enters at the PO price, so a line without one cannot be received.
  const missingPriceLines = (watchedLines ?? []).filter(
    (line) =>
      line?.included && (line.vrUnitario == null || line.vrUnitario <= 0),
  );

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
        description="Record the goods that physically arrived. Stock enters at the price negotiated on the purchase order, so the average cost is updated right away. The supplier invoice later confirms that price — or corrects it."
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
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              type="button"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                            >
                              {field.value ? (
                                formatearFecha(field.value)
                              ) : (
                                <span>Select date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            fromDate={periodoBounds.fromDate}
                            toDate={periodoBounds.toDate}
                            defaultMonth={periodoBounds.defaultMonth}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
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
                                        field.onChange(values.floatValue);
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
                <span>{formatearMoneda(receptionTotal)}</span>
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
                registerPackageList.isPending || missingPriceLines.length > 0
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
