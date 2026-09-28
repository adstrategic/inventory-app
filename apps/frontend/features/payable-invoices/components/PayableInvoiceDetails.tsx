"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingComponent } from "@/components/loading-component";
import { ErrorBoundary } from "@/components/error-boundary";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { usePayableInvoice } from "../hooks/usePayableInvoices";
import { payableInvoiceUtils } from "../services/payable-invoice-api";
import type { ServerPayableInvoiceItem } from "../types/server-types";
import {
  usePaymentManager,
  useCreditNoteManager,
  useDebitNoteManager,
  useMovimientosCXP,
  PaymentFormModal,
  CreditNoteFormModal,
  DebitNoteFormModal,
  MOV_CXP_TYPE_LABELS,
} from "../mov-cxp";

function formatDate(value?: string | null): string {
  return value ? formatearFecha(value) : "—";
}

function LinesTable({
  lines,
  showQuantity,
}: {
  lines: ServerPayableInvoiceItem[];
  showQuantity: boolean;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Description</TableHead>
          {showQuantity && (
            <TableHead className="text-right">Quantity</TableHead>
          )}
          <TableHead className="text-right">Unit</TableHead>
          <TableHead className="text-right">Net</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((line) => (
          <TableRow key={line.PIUId}>
            <TableCell>
              {line.invcaruni?.CKDescripcion || line.PIUDescripcion}
            </TableCell>
            {showQuantity && (
              <TableCell className="text-right">
                {line.PIUCantidadRecibida ?? "—"}
              </TableCell>
            )}
            <TableCell className="text-right">
              {formatearMoneda(Number(line.PIUVrUnitario))}
            </TableCell>
            <TableCell className="text-right">
              {formatearMoneda(Number(line.PIUVrNeto))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function PayableInvoiceDetails({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const { data: inv, isLoading, error } = usePayableInvoice(secuencia);
  const { data: movimientos } = useMovimientosCXP(secuencia);

  const paymentManager = usePaymentManager();
  const creditNoteManager = useCreditNoteManager();
  const debitNoteManager = useDebitNoteManager();

  if (error) {
    return (
      <ErrorBoundary
        error={error}
        entityName="Payable Invoices"
        url={{
          path: "/accounts-payable",
          displayText: "Back to Accounts Payable",
        }}
      />
    );
  }

  if (isLoading || !inv) {
    return <LoadingComponent variant="dashboard" />;
  }

  const invoiceDate = new Date(inv.PIGFechaCreado);
  const isVoided = inv.PIGEstado === "VOIDED";
  const isPaid = inv.PIGEstado === "PAID";

  const lines = inv.payableInvoiceU || [];
  const coveredOrders = inv.purchaseOrders || [];

  // Package-list invoices group their lines per reception; legacy/SECONDARY
  // invoices fall back to a flat list.
  const groupedByPackageList = new Map<
    number,
    {
      label: string;
      lines: ServerPayableInvoiceItem[];
    }
  >();
  let hasUngroupedLines = false;
  for (const line of lines) {
    const plg = line.packageListU?.packageListG;
    if (!plg) {
      hasUngroupedLines = true;
      continue;
    }
    const group = groupedByPackageList.get(plg.PLGId) ?? {
      label: `PO #${plg.purchaseOrderG?.POGNro ?? "?"} — Package list #${plg.PLGNro} (${formatDate(plg.PLGFechaRecepcion)})`,
      lines: [],
    };
    group.lines.push(line);
    groupedByPackageList.set(plg.PLGId, group);
  }
  const groups = Array.from(groupedByPackageList.values());
  const flatLines = hasUngroupedLines || groups.length === 0 ? lines : [];
  const showQuantity = lines.some((l) => l.PIUCantidadRecibida != null);

  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <Button variant="ghost" onClick={() => router.push("/accounts-payable")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Payable Invoice #{inv.PIGNro}</h1>
          <Badge
            variant={payableInvoiceUtils.estadoBadgeVariant(inv.PIGEstado)}
            className={payableInvoiceUtils.estadoBadgeClassName(inv.PIGEstado)}
          >
            {payableInvoiceUtils.estadoLabel(inv.PIGEstado)}
          </Badge>
        </div>
        {!isVoided && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => paymentManager.open(secuencia, invoiceDate)}
              disabled={isPaid}
            >
              Register payment
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => creditNoteManager.open(secuencia, invoiceDate)}
              disabled={isPaid}
            >
              Credit note
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => debitNoteManager.open(secuencia, invoiceDate)}
              disabled={isPaid}
            >
              Debit note
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Supplier</p>
            <p className="font-medium">{inv.mproved?.MPDescripcion ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Supplier invoice #</p>
            <p className="font-medium">{inv.PIGNroFactura ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">
              Covered purchase order
              {coveredOrders.length === 1 ? "" : "s"}
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              {coveredOrders.length > 0 ? (
                coveredOrders.map((link) =>
                  link.purchaseOrderG ? (
                    <Badge
                      key={link.PPOId}
                      variant="outline"
                      className="cursor-pointer"
                      onClick={() =>
                        router.push(
                          `/purchase-orders/${link.purchaseOrderG!.POGOrgSecuencia}`,
                        )
                      }
                    >
                      PO #{link.purchaseOrderG.POGNro}
                    </Badge>
                  ) : null,
                )
              ) : inv.purchaseOrderG ? (
                <Badge
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() =>
                    router.push(
                      `/purchase-orders/${inv.purchaseOrderG!.POGOrgSecuencia}`,
                    )
                  }
                >
                  PO #{inv.purchaseOrderG.POGNro}
                </Badge>
              ) : (
                <span className="font-medium">—</span>
              )}
            </div>
          </div>
          <div>
            <p className="text-muted-foreground">Invoice date</p>
            <p className="font-medium">{formatDate(inv.PIGFechaCreado)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Due date</p>
            <p className="font-medium">{formatDate(inv.PIGFechaVencimiento)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Invoice total</p>
            <p className="font-medium">
              {formatearMoneda(Number(inv.PIGValorTotalNeto))}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Adjusted total</p>
            <p className="font-medium">
              {formatearMoneda(Number(inv.PIGValorTotalAjustado))}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Balance</p>
            <p className="font-medium">
              {formatearMoneda(Number(inv.PIGSaldo))}
            </p>
          </div>
        </CardContent>
      </Card>

      {flatLines.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Lines</CardTitle>
          </CardHeader>
          <CardContent>
            <LinesTable lines={flatLines} showQuantity={showQuantity} />
          </CardContent>
        </Card>
      ) : (
        groups.map((group) => (
          <Card key={group.label}>
            <CardHeader>
              <CardTitle className="text-base">{group.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <LinesTable lines={group.lines} showQuantity={showQuantity} />
            </CardContent>
          </Card>
        ))
      )}

      <div className="flex justify-end gap-6 text-lg font-bold">
        <span>Total</span>
        <span>{formatearMoneda(Number(inv.PIGValorTotalBruto))}</span>
      </div>
      {Number(inv.PIGValorTotalAjustado) !== Number(inv.PIGValorTotalNeto) && (
        <div className="flex justify-end gap-6 text-lg font-bold">
          <span>Adjusted total</span>
          <span>{formatearMoneda(Number(inv.PIGValorTotalAjustado))}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Movements</CardTitle>
        </CardHeader>
        <CardContent>
          {movimientos && movimientos.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimientos.map((m) => (
                  <TableRow key={m.MCPId}>
                    <TableCell>
                      {MOV_CXP_TYPE_LABELS[m.MCPMovementType] ?? "—"}
                    </TableCell>
                    <TableCell>{m.MCPNroDocumento}</TableCell>
                    <TableCell>{m.MCPDescripcion}</TableCell>
                    <TableCell>{formatDate(m.MCPFecha)}</TableCell>
                    <TableCell className="text-right">
                      {formatearMoneda(Number(m.MCPValor))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No movements registered yet.
            </p>
          )}
        </CardContent>
      </Card>

      <PaymentFormModal
        isOpen={paymentManager.isOpen}
        onClose={paymentManager.close}
        form={paymentManager.form}
        onSubmit={paymentManager.onSubmit}
        isLoading={paymentManager.isMutating}
        invoiceCreatedAt={paymentManager.invoiceCreatedAt}
      />
      <CreditNoteFormModal
        isOpen={creditNoteManager.isOpen}
        onClose={creditNoteManager.close}
        form={creditNoteManager.form}
        onSubmit={creditNoteManager.onSubmit}
        isLoading={creditNoteManager.isMutating}
        invoiceCreatedAt={creditNoteManager.invoiceCreatedAt}
      />
      <DebitNoteFormModal
        isOpen={debitNoteManager.isOpen}
        onClose={debitNoteManager.close}
        form={debitNoteManager.form}
        onSubmit={debitNoteManager.onSubmit}
        isLoading={debitNoteManager.isMutating}
        invoiceCreatedAt={debitNoteManager.invoiceCreatedAt}
      />
    </div>
  );
}
