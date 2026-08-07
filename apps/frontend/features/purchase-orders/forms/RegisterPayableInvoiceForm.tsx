"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingComponent } from "@/components/loading-component";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePurchaseOrder } from "../hooks/usePurchaseOrders";
import {
  payableInvoiceApi,
  type RegisterPayableInvoiceLine,
} from "@/features/payable-invoices/services/payable-invoice-api";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface LineState {
  POUId: number;
  descripcion: string;
  vrUnitario: number | null;
  /** Price negotiated on the purchase order, offered as the default amount. */
  poPrice: number | null;
}

function toPoPrice(value: string | number | null): number | null {
  if (value == null) return null;
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? price : null;
}

/**
 * Registers the payable invoice for a SECONDARY purchase order (service lines
 * + amounts, no inventory). MAIN purchase orders are invoiced from the
 * Payable Invoices module by selecting their package lists.
 */
export function RegisterPayableInvoiceForm({
  secuencia,
}: {
  secuencia: number;
}) {
  const router = useRouter();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);

  const [nroFactura, setNroFactura] = useState("");
  const [fecha, setFecha] = useState(today());
  const [vencimiento, setVencimiento] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lines, setLines] = useState<LineState[] | null>(null);

  // Initialize line state once the PO loads, defaulting each amount to the
  // price negotiated on the purchase order.
  const initialLines = useMemo<LineState[]>(() => {
    if (!po?.purchaseOrderU) return [];
    return po.purchaseOrderU.map((item) => {
      const poPrice = toPoPrice(item.POUValorUnitario);
      return {
        POUId: item.POUId,
        descripcion: item.POUDescripcion,
        vrUnitario: poPrice,
        poPrice,
      };
    });
  }, [po?.purchaseOrderU]);

  const rows = lines ?? initialLines;

  const updateRow = (idx: number, patch: Partial<LineState>) => {
    setLines((prev) => {
      const base = prev ?? initialLines;
      const next = [...base];
      next[idx] = { ...next[idx], ...patch } as LineState;
      return next;
    });
  };

  const total = rows.reduce((sum, r) => sum + Number(r.vrUnitario ?? 0), 0);

  if (isLoading || !po) {
    return <LoadingComponent variant="dashboard" />;
  }

  if (po.POGTipo === "MAIN") {
    return (
      <div className="p-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          Main purchase orders are invoiced from the Payable Invoices module by
          selecting their package lists.
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/purchase-orders/${secuencia}`)}
          >
            Back to purchase order
          </Button>
          <Button onClick={() => router.push("/accounts-payable/register")}>
            Register invoice from package lists
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    // The supplier's own invoice number identifies the document — required.
    if (!nroFactura.trim()) {
      toast.error("Enter the supplier invoice number");
      return;
    }
    for (const row of rows) {
      if (row.vrUnitario == null || row.vrUnitario <= 0) {
        toast.error("Enter an amount greater than 0 for every line");
        return;
      }
    }

    const lineas: RegisterPayableInvoiceLine[] = rows.map((row) => ({
      POUId: row.POUId,
      descripcion: row.descripcion,
      vrUnitario: Number(row.vrUnitario),
    }));

    setSubmitting(true);
    try {
      const invoice = await payableInvoiceApi.register(secuencia, {
        PIGNroFactura: nroFactura.trim(),
        PIGFechaCreado: new Date(fecha).toISOString(),
        PIGFechaVencimiento: vencimiento
          ? new Date(vencimiento).toISOString()
          : null,
        lineas,
      });
      toast.success("Invoice registered");
      router.push(`/accounts-payable/${invoice.PIGOrgSecuencia}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to register invoice");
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
          Register invoice — PO #{po.POGNro}
        </h1>
        <Badge variant="outline">Secondary</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium">Supplier invoice # *</label>
            <Input
              value={nroFactura}
              onChange={(e) => setNroFactura(e.target.value)}
              placeholder="From the supplier's invoice"
              maxLength={50}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Invoice date *</label>
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Due date</label>
            <Input
              type="date"
              value={vencimiento}
              onChange={(e) => setVencimiento(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Services</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, idx) => (
                <TableRow key={row.POUId}>
                  <TableCell>{row.descripcion}</TableCell>
                  <TableCell className="text-right">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-28 ml-auto"
                      value={row.vrUnitario ?? ""}
                      onChange={(e) =>
                        updateRow(idx, {
                          vrUnitario:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                    {/* Ticked while the input still holds the price negotiated
                        on the PO; tick it again to restore. */}
                    {row.poPrice != null && (
                      <label className="mt-1 flex items-center justify-end gap-1.5 text-xs text-muted-foreground cursor-pointer">
                        <Checkbox
                          checked={row.vrUnitario === row.poPrice}
                          onCheckedChange={(checked) =>
                            updateRow(idx, {
                              vrUnitario: checked ? row.poPrice : null,
                            })
                          }
                        />
                        PO price ({row.poPrice.toFixed(2)})
                      </label>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-end gap-6 mt-4 text-lg font-bold">
            <span>Total</span>
            <span>{total.toFixed(2)}</span>
          </div>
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
          {submitting ? "Registering..." : "Register invoice"}
        </Button>
      </div>
    </div>
  );
}
