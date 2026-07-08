"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PurchaseOrderMultiSelect } from "../components/PurchaseOrderMultiSelect";
import {
  payableInvoiceApi,
  type RegisterFromPackageListsEntry,
} from "../services/payable-invoice-api";
import type {
  ServerEligiblePackageList,
  ServerEligiblePurchaseOrder,
} from "../types/server-types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

/**
 * Registers a payable invoice for MAIN purchase orders by selecting their
 * package lists (receptions pending cost). The invoice can cover package
 * lists from SEVERAL purchase orders of the same supplier. On submit the
 * zero-cost inventory entries of the covered package lists are re-costed with
 * the invoice unit prices (which also corrects the cost of dispatches already
 * made from that stock).
 */
export function RegisterInvoiceFromPackageListsForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedPOs, setSelectedPOs] = useState<ServerEligiblePurchaseOrder[]>(
    [],
  );
  const [selectedPlgIds, setSelectedPlgIds] = useState<Set<number>>(new Set());
  const [prices, setPrices] = useState<Record<number, number | null>>({});

  const [nroFactura, setNroFactura] = useState("");
  const [fecha, setFecha] = useState(today());
  const [vencimiento, setVencimiento] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const togglePO = (po: ServerEligiblePurchaseOrder) => {
    setSelectedPOs((prev) => {
      const exists = prev.some((p) => p.POGId === po.POGId);
      if (exists) {
        // Deselecting a PO drops its package lists from the selection.
        setSelectedPlgIds((ids) => {
          const next = new Set(ids);
          for (const pl of po.packageLists) next.delete(pl.PLGId);
          return next;
        });
        return prev.filter((p) => p.POGId !== po.POGId);
      }
      // A PO with exactly one pending package list is included automatically.
      if (po.packageLists.length === 1) {
        setSelectedPlgIds((ids) => new Set(ids).add(po.packageLists[0]!.PLGId));
      }
      return [...prev, po];
    });
  };

  const togglePackageList = (pl: ServerEligiblePackageList) => {
    setSelectedPlgIds((prev) => {
      const next = new Set(prev);
      if (next.has(pl.PLGId)) next.delete(pl.PLGId);
      else next.add(pl.PLGId);
      return next;
    });
  };

  // Selected package lists, grouped under their PO, in selection order.
  const groups = selectedPOs.flatMap((po) =>
    po.packageLists
      .filter((pl) => selectedPlgIds.has(pl.PLGId))
      .map((pl) => ({ po, pl })),
  );

  const groupSubtotal = (pl: ServerEligiblePackageList): number =>
    pl.packageListU.reduce(
      (sum, item) =>
        sum + Number(item.PLUCantidad) * Number(prices[item.PLUId] ?? 0),
      0,
    );

  const total = groups.reduce((sum, { pl }) => sum + groupSubtotal(pl), 0);

  const handleSubmit = async () => {
    if (groups.length === 0) {
      toast.error("Select at least one package list to invoice");
      return;
    }
    for (const { pl } of groups) {
      for (const item of pl.packageListU) {
        const price = prices[item.PLUId];
        if (price == null || price <= 0) {
          toast.error(
            `Enter a unit price greater than 0 for "${item.PLUDescripcion}" (package list #${pl.PLGNro})`,
          );
          return;
        }
      }
    }

    const packageLists: RegisterFromPackageListsEntry[] = groups.map(
      ({ pl }) => ({
        PLGId: pl.PLGId,
        lineas: pl.packageListU.map((item) => ({
          PLUId: item.PLUId,
          vrUnitario: Number(prices[item.PLUId]),
        })),
      }),
    );

    setSubmitting(true);
    try {
      const invoice = await payableInvoiceApi.registerFromPackageLists({
        PIGNroFactura: nroFactura || null,
        PIGFechaCreado: new Date(fecha).toISOString(),
        PIGFechaVencimiento: vencimiento
          ? new Date(vencimiento).toISOString()
          : null,
        packageLists,
      });
      toast.success("Invoice registered and inventory costs updated");
      queryClient.invalidateQueries({ queryKey: ["payableInvoices"] });
      queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
      router.push(`/accounts-payable/${invoice.PIGOrgSecuencia}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to register invoice");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <Button variant="ghost" onClick={() => router.push("/accounts-payable")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to accounts payable
      </Button>

      <div>
        <h1 className="text-2xl font-bold">Register invoice</h1>
        <p className="text-sm text-muted-foreground">
          Select the purchase orders and package lists this supplier invoice
          covers, then set the unit prices. Submitting re-costs the received
          inventory (and any dispatches already made from it).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <PurchaseOrderMultiSelect selected={selectedPOs} onToggle={togglePO} />
          <p className="text-xs text-muted-foreground">
            Only issued main purchase orders with at least one package list
            pending cost appear here. Secondary (service) purchase orders are
            invoiced from their own detail page.
          </p>

          {/* Package-list pickers for POs with more than one pending reception */}
          {selectedPOs
            .filter((po) => po.packageLists.length > 1)
            .map((po) => (
              <div key={po.POGId} className="rounded-md border p-3 space-y-2">
                <p className="text-sm font-medium">
                  PO #{po.POGNro} — select the package lists covered by this
                  invoice
                </p>
                {po.packageLists.map((pl) => (
                  <label
                    key={pl.PLGId}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedPlgIds.has(pl.PLGId)}
                      onCheckedChange={() => togglePackageList(pl)}
                    />
                    <span>
                      Package list #{pl.PLGNro} —{" "}
                      {formatDate(pl.PLGFechaRecepcion)} (
                      {pl.packageListU.length} item
                      {pl.packageListU.length === 1 ? "" : "s"})
                    </span>
                  </label>
                ))}
              </div>
            ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invoice details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium">Supplier invoice #</label>
            <Input
              value={nroFactura}
              onChange={(e) => setNroFactura(e.target.value)}
              placeholder="Optional"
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

      {groups.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            <PackageOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
            Select purchase orders (and their package lists) to load the items
            to price.
          </CardContent>
        </Card>
      ) : (
        groups.map(({ po, pl }) => (
          <Card key={pl.PLGId}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">
                PO #{po.POGNro} — Package list #{pl.PLGNro} (
                {formatDate(pl.PLGFechaRecepcion)})
              </CardTitle>
              <Badge variant="secondary">Pending cost</Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pl.packageListU.map((item) => {
                    const price = prices[item.PLUId] ?? null;
                    const net = Number(item.PLUCantidad) * Number(price ?? 0);
                    return (
                      <TableRow key={item.PLUId}>
                        <TableCell>
                          {item.invcaruni?.CKDescripcion || item.PLUDescripcion}
                        </TableCell>
                        <TableCell className="text-right">
                          {Number(item.PLUCantidad)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            className="w-28 ml-auto"
                            value={price ?? ""}
                            onChange={(e) =>
                              setPrices((prev) => ({
                                ...prev,
                                [item.PLUId]:
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value),
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {net.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="flex justify-end gap-6 mt-3 text-sm font-medium">
                <span>Subtotal</span>
                <span>{groupSubtotal(pl).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        ))
      )}

      <div className="flex items-center justify-between sticky bottom-0 bg-background border rounded-md p-4">
        <div className="text-lg font-bold">
          Total <span className="ml-2">{total.toFixed(2)}</span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/accounts-payable")}
          >
            Cancel
          </Button>
          <Button
            disabled={submitting || groups.length === 0}
            onClick={handleSubmit}
          >
            {submitting ? "Registering..." : "Register invoice"}
          </Button>
        </div>
      </div>
    </div>
  );
}
