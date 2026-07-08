"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { LoadingComponent } from "@/components/loading-component";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePurchaseOrder } from "@/features/purchase-orders/hooks/usePurchaseOrders";
import {
  packageListApi,
  type RegisterPackageListLine,
} from "../services/package-list-api";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface LineState {
  POUId: number;
  descripcion: string;
  cantidadPedida: number | null;
  yaRecibido: number;
  restante: number | null;
  included: boolean;
  receiveRemaining: boolean;
  cantidadRecibida: number | null;
}

/**
 * Registers a package list (physical reception) for an issued MAIN purchase
 * order. No costs here — the reception creates zero-cost inventory entries;
 * unit prices are set later when the supplier invoice is registered.
 */
export function PackageListForm({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);

  const [nroPackageList, setNroPackageList] = useState<string>("");
  const [fechaRecepcion, setFechaRecepcion] = useState(today());
  const [observaciones, setObservaciones] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lines, setLines] = useState<LineState[] | null>(null);

  // Cumulative quantity already received per PO line across all prior package
  // lists of this purchase order.
  const receivedByPou = useMemo(() => {
    const map = new Map<number, number>();
    for (const pl of po?.packageLists ?? []) {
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
  }, [po?.packageLists]);

  // Product lines of the PO (package lists are MAIN-only, service lines excluded).
  const initialLines = useMemo<LineState[]>(() => {
    if (!po?.purchaseOrderU) return [];
    return po.purchaseOrderU
      .filter((item) => item.POUInvcaruniId != null)
      .map((item) => {
        const ordered =
          item.POUCantidad != null ? Number(item.POUCantidad) : null;
        const yaRecibido = receivedByPou.get(item.POUId) ?? 0;
        const restante =
          ordered != null ? Math.max(ordered - yaRecibido, 0) : null;
        return {
          POUId: item.POUId,
          descripcion: item.invcaruni?.CKDescripcion || item.POUDescripcion,
          cantidadPedida: ordered,
          yaRecibido,
          restante,
          included: true,
          receiveRemaining: restante != null,
          cantidadRecibida: restante,
        };
      });
  }, [po?.purchaseOrderU, receivedByPou]);

  const rows = lines ?? initialLines;

  const updateRow = (idx: number, patch: Partial<LineState>) => {
    setLines((prev) => {
      const base = prev ?? initialLines;
      const next = [...base];
      next[idx] = { ...next[idx], ...patch } as LineState;
      return next;
    });
  };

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

  const receivedQty = (row: LineState): number | null =>
    row.receiveRemaining ? row.restante : row.cantidadRecibida;

  const handleSubmit = async () => {
    const nro = nroPackageList === "" ? NaN : Number(nroPackageList);
    if (!Number.isInteger(nro) || nro <= 0) {
      toast.error("Enter a valid package list number");
      return;
    }

    const included = rows.filter((row) => row.included);
    if (included.length === 0) {
      toast.error("Include at least one product line");
      return;
    }
    for (const row of included) {
      const qty = receivedQty(row);
      if (qty == null || qty <= 0) {
        toast.error(
          `Enter the received quantity for "${row.descripcion}" (must be greater than 0)`,
        );
        return;
      }
    }

    const lineas: RegisterPackageListLine[] = included.map((row) => ({
      POUId: row.POUId,
      cantidad: Number(receivedQty(row)),
    }));

    setSubmitting(true);
    try {
      const packageList = await packageListApi.register(secuencia, {
        PLGNro: nro,
        PLGFechaRecepcion: new Date(fechaRecepcion).toISOString(),
        PLGObservaciones: observaciones || null,
        lineas,
      });
      toast.success(
        `Package list #${packageList.PLGNro} registered — inventory received at zero cost, pending invoice`,
      );
      queryClient.invalidateQueries({
        queryKey: ["purchaseOrders", "detail", secuencia],
      });
      router.push(`/purchase-orders/${secuencia}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to register package list");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <Button
        variant="ghost"
        onClick={() => router.push(`/purchase-orders/${secuencia}`)}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to purchase order
      </Button>

      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">
          Register package list — PO #{po.POGNro}
        </h1>
        <Badge variant="outline">Reception</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        Record the goods that physically arrived. This puts stock in the
        warehouse without a cost; unit prices are set later when you register
        the supplier invoice from the Payable Invoices module.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Reception details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">
                Package list number *
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                value={nroPackageList}
                onChange={(e) => setNroPackageList(e.target.value)}
                placeholder="From the physical document"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Reception date *</label>
              <Input
                type="date"
                value={fechaRecepcion}
                onChange={(e) => setFechaRecepcion(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Notes</label>
            <Input
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Optional"
              maxLength={255}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items received</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Include</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Ordered</TableHead>
                <TableHead className="text-right">Already received</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead className="text-center">Receive remaining</TableHead>
                <TableHead className="text-right">Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6">
                    This purchase order has no product lines
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row, idx) => {
                  const qty = receivedQty(row);
                  const overRemaining =
                    row.restante != null && qty != null && qty > row.restante;
                  return (
                    <TableRow
                      key={row.POUId}
                      className={row.included ? "" : "opacity-50"}
                    >
                      <TableCell>
                        <Checkbox
                          checked={row.included}
                          onCheckedChange={(checked) =>
                            updateRow(idx, { included: Boolean(checked) })
                          }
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
                        <Checkbox
                          disabled={!row.included || row.restante == null}
                          checked={row.receiveRemaining}
                          onCheckedChange={(checked) =>
                            updateRow(idx, {
                              receiveRemaining: Boolean(checked),
                              cantidadRecibida: checked
                                ? row.restante
                                : row.cantidadRecibida,
                            })
                          }
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end gap-1">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            className="w-24 ml-auto"
                            disabled={!row.included || row.receiveRemaining}
                            value={
                              row.receiveRemaining
                                ? (row.restante ?? "")
                                : (row.cantidadRecibida ?? "")
                            }
                            onChange={(e) =>
                              updateRow(idx, {
                                cantidadRecibida:
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value),
                              })
                            }
                          />
                          {overRemaining && (
                            <span className="text-xs text-amber-600">
                              More than remaining
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => router.push(`/purchase-orders/${secuencia}`)}
        >
          Cancel
        </Button>
        <Button disabled={submitting} onClick={handleSubmit}>
          {submitting ? "Registering..." : "Register package list"}
        </Button>
      </div>
    </div>
  );
}
