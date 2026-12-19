"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Calendar,
  ChevronRight,
  DollarSign,
  Download,
  FileText,
  Mail,
  Package,
  PackageOpen,
  Pencil,
  RefreshCw,
  Send,
  Ship,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { ResendDocumentButton } from "@/components/shared/resend-document-button";
import {
  EmailRecipientsDialog,
  type EmailDialogOptions,
} from "@/components/shared/email-recipients-dialog";
import {
  EntityDetails,
  type EntityAction,
  type EntitySection,
} from "@/components/shared/entity-details";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { DocumentList } from "@/features/documents/components/DocumentList";
import { useDocumentsForDocument } from "@/features/documents/hooks/useDocuments";
import {
  usePurchaseOrder,
  useIssuePurchaseOrder,
  useReissuePurchaseOrder,
  useDeletePurchaseOrder,
} from "../hooks/usePurchaseOrders";
import {
  purchaseOrderApi,
  purchaseOrderUtils,
} from "../services/purchase-order-api";
import { useRole } from "@/hooks/useRole";
import {
  AgreedNote,
  AgreedTotalNote,
  InvoicedBreakdownNote,
} from "./AgreedPriceNote";
import {
  VoidPurchaseOrderDialog,
  type VoidPurchaseOrderTarget,
} from "./VoidPurchaseOrderDialog";

function formatDate(value?: string | null): string {
  if (!value) return "N/A";
  return formatearFecha(value);
}

export function PurchaseOrderDetails({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const { data: po, isLoading, error } = usePurchaseOrder(secuencia);

  // The PDF is archived to S3 by the outbox worker after issuing, so a draft
  // has nothing to show yet.
  const { data: documentsData } = useDocumentsForDocument(
    "purchase-order",
    secuencia,
    po?.POGEstado === "ISSUED" || po?.POGEstado === "VOIDED",
  );

  const issue = useIssuePurchaseOrder();
  const reissue = useReissuePurchaseOrder();
  const del = useDeletePurchaseOrder();
  const busy = issue.isPending || reissue.isPending || del.isPending;

  const isDraft = po?.POGEstado === "DRAFT";
  const isIssued = po?.POGEstado === "ISSUED";
  const isVoided = po?.POGEstado === "VOIDED";
  const { hasRole } = useRole();
  // Only admins hold the purchaseOrder "void" permission.
  const canVoid = hasRole("admin");
  const [voidTarget, setVoidTarget] = useState<VoidPurchaseOrderTarget | null>(
    null,
  );
  const isMain = po?.POGTipo === "MAIN";
  const items = po?.purchaseOrderU ?? [];
  const packageLists = po?.packageLists ?? [];
  const payableInvoices = po?.payableInvoices ?? [];
  const secondaryOrders = po?.children ?? [];
  // Negotiated (pre-invoice) money: this order's own lines, plus the secondary
  // orders (freight, customs...) attached to it.
  // Once an invoice bills a different price the order follows it; the agreed
  // figures are kept to show underneath (system only, not on the PDF).
  const ownTotal = purchaseOrderUtils.itemsTotal(items);
  const ownAgreedTotal = purchaseOrderUtils.agreedItemsTotal(items);
  const ownPriceChanged = purchaseOrderUtils.hasPriceChange(items);
  const activeSecondaryOrders = secondaryOrders.filter(
    (child) => child.POGEstado !== "VOIDED",
  );
  const secondaryTotal = activeSecondaryOrders.reduce(
    (sum, child) => sum + purchaseOrderUtils.itemsTotal(child.purchaseOrderU),
    0,
  );
  const secondaryAgreedTotal = activeSecondaryOrders.reduce(
    (sum, child) =>
      sum + purchaseOrderUtils.agreedItemsTotal(child.purchaseOrderU),
    0,
  );
  const landedPriceChanged =
    ownPriceChanged ||
    activeSecondaryOrders.some((child) =>
      purchaseOrderUtils.hasPriceChange(child.purchaseOrderU),
    );
  // Items are locked once goods have been received against the order; edit and
  // re-issue are hidden entirely once the first package list exists.
  const hasReceptions = packageLists.length > 0;
  const itemsEditable = isIssued && !hasReceptions;
  // Same rules the backend enforces, to explain the disabled action up front.
  const voidBlockedReason = hasReceptions
    ? "It has registered package lists"
    : payableInvoices.some((invoice) => invoice.PIGEstado !== "VOIDED")
      ? "It has an active payable invoice"
      : activeSecondaryOrders.length > 0
        ? "Void or delete its secondary purchase orders first"
        : undefined;
  // Ordered / arrived / remaining rollup per line for the MAIN items table.
  const receipts = purchaseOrderUtils.computeItemReceipts(po);
  // Reception lines only store the linked PO line id, so resolve the product
  // name/unit from the PO item; origin is the supplier's country (single-origin
  // per MAIN order, since products are filtered by the supplier's country).
  const itemsById = new Map(items.map((it) => [it.POUId, it]));
  const supplierOrigin = po?.mproved?.ciudad?.estado?.pais?.nombre ?? null;

  // Which recipients dialog is open (issue / re-issue); both send to the chosen emails.
  const [emailDialog, setEmailDialog] = useState<"issue" | "reissue" | null>(
    null,
  );

  const handleIssue = () => {
    if (items.length === 0) {
      toast.error("Add at least one item before issuing");
      return;
    }
    setEmailDialog("issue");
  };

  const handleReissue = () => setEmailDialog("reissue");

  const confirmIssue = async (
    emails: string[],
    { sendEmail }: EmailDialogOptions,
  ) => {
    await issue.mutateAsync({ secuencia, emails, sendEmail });
    toast.success(
      sendEmail
        ? `Purchase order issued and sent to ${emails.join(", ")}`
        : "Purchase order issued without sending an email",
    );
  };

  const confirmReissue = async (
    emails: string[],
    { sendEmail }: EmailDialogOptions,
  ) => {
    await reissue.mutateAsync({ secuencia, emails, sendEmail });
    toast.success(
      sendEmail
        ? `Purchase order re-issued and re-sent to ${emails.join(", ")}`
        : "Purchase order re-issued without sending an email",
    );
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this draft purchase order?")) return;
    try {
      await del.mutateAsync(secuencia);
      toast.success("Purchase order deleted");
      router.push("/purchase-orders");
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete purchase order");
    }
  };

  const sections: EntitySection[] = po
    ? [
        {
          title: "Purchase Order Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Number",
              value: `#${po.POGNro}`,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Type",
              value: purchaseOrderUtils.tipoLabel(po.POGTipo),
              icon: <Package className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Status",
              value: purchaseOrderUtils.estadoLabel(po.POGEstado),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Supplier",
              value: po.mproved?.MPDescripcion || "N/A",
              icon: <Truck className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Supplier email",
              value: po.POGCorreo1,
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            ...(po.POGCorreo2
              ? [
                  {
                    label: "Secondary email",
                    value: po.POGCorreo2,
                    icon: <Mail className="h-4 w-4 text-muted-foreground" />,
                  },
                ]
              : []),
            {
              label: "Created Date",
              value: formatDate(po.POGFechaCreado),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Issue Date",
              value: formatDate(po.POGFechaEmision),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(po.POGTipo === "SECONDARY" && po.parent
              ? [
                  {
                    label: "Main Purchase Order",
                    value: `#${po.parent.POGNro}`,
                    icon: (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            ...(po.POGContacto
              ? [
                  {
                    label: "Contact person",
                    value: po.POGContacto,
                    icon: <Truck className="h-4 w-4 text-muted-foreground" />,
                  },
                ]
              : []),
            // Negotiated terms — only the ones actually agreed are shown.
            ...(po.POGFechaEnvio
              ? [
                  {
                    label: "Ship date",
                    value: po.POGFechaEnvio,
                    icon: <Ship className="h-4 w-4 text-muted-foreground" />,
                  },
                ]
              : []),
            ...(po.POGTerminosPago
              ? [
                  {
                    label: "Pay terms",
                    value: po.POGTerminosPago,
                    icon: (
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            ...(po.POGTerminoVenta
              ? [
                  {
                    label: "Sale term",
                    value: po.POGTerminoVenta,
                    icon: (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            ...(po.POGTerminosNegociacion
              ? [
                  {
                    label: "Negotiation terms",
                    value: po.POGTerminosNegociacion,
                    icon: (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            ...(po.POGObservaciones
              ? [
                  {
                    label: "Notes",
                    value: po.POGObservaciones,
                    icon: (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
          ],
        },
        {
          title: "Items",
          icon: <Package className="h-5 w-5" />,
          fields: [],
          customContent: (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>{isMain ? "Product" : "Service"}</TableHead>
                  {isMain && (
                    <>
                      <TableHead className="text-right">Ordered</TableHead>
                      <TableHead className="text-right">Arrived</TableHead>
                      <TableHead className="text-right">Remaining</TableHead>
                    </>
                  )}
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isMain ? 7 : 4}
                      className="text-center py-6"
                    >
                      No items
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => {
                    const receipt = receipts.get(item.POUId);
                    const remaining = receipt?.remaining ?? 0;
                    const agreed = purchaseOrderUtils.agreedPrice(item);
                    return (
                      <TableRow
                        key={item.POUId}
                        // Notes under the price make the row taller; keep every
                        // cell on the first line so the figures read across.
                        className={agreed != null ? "[&>td]:align-top" : undefined}
                      >
                        <TableCell>{item.POUNro}</TableCell>
                        <TableCell>
                          {isMain
                            ? item.invcaruni?.CKDescripcion || "N/A"
                            : item.POUDescripcion}
                        </TableCell>
                        {isMain && (
                          <>
                            <TableCell className="text-right">
                              {receipt?.ordered ?? "N/A"}
                            </TableCell>
                            <TableCell className="text-right">
                              {receipt?.arrived ?? 0}
                            </TableCell>
                            <TableCell className="text-right">
                              {remaining < 0 ? (
                                <span className="text-amber-600">
                                  0
                                  <span className="ml-1 text-xs text-muted-foreground">
                                    (+{Math.abs(remaining)} over)
                                  </span>
                                </span>
                              ) : (
                                remaining
                              )}
                            </TableCell>
                          </>
                        )}
                        <TableCell className="text-right tabular-nums">
                          {item.POUValorUnitario != null
                            ? formatearMoneda(Number(item.POUValorUnitario))
                            : "—"}
                          {agreed != null && <AgreedNote value={agreed} />}
                          {isMain && (
                            <InvoicedBreakdownNote
                              groups={purchaseOrderUtils.invoicedBreakdown(
                                item,
                              )}
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {item.POUValorUnitario != null
                            ? formatearMoneda(
                                purchaseOrderUtils.lineAmount(item),
                              )
                            : "—"}
                          {agreed != null && (
                            <AgreedNote
                              value={purchaseOrderUtils.agreedLineAmount(item)}
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
                {items.length > 0 && (
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableCell
                      colSpan={isMain ? 6 : 3}
                      className="text-right font-medium align-top"
                    >
                      {ownPriceChanged
                        ? "Total (invoiced prices)"
                        : "Negotiated total"}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {/* A line with no price (open price) leaves the total unknown. */}
                      {purchaseOrderUtils.hasUnpricedItems(items)
                        ? "—"
                        : formatearMoneda(ownTotal)}
                      {ownPriceChanged && (
                        <AgreedTotalNote
                          agreed={ownAgreedTotal}
                          current={ownTotal}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          ),
        },
        // Secondary orders (freight, customs...) charged against this order.
        // Deliberately card rows rather than the Package Lists table, so the
        // two related-document sections read differently at a glance.
        ...(isMain && secondaryOrders.length > 0
          ? [
              {
                title: "Secondary Purchase Orders",
                icon: <Ship className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="space-y-3">
                    {/* One self-contained card per secondary order, each with
                        its own service table — visually distinct from the
                        single grouped table used by Package Lists. */}
                    {secondaryOrders.map((child) => {
                      const lines = child.purchaseOrderU ?? [];
                      return (
                        <div
                          key={child.POGId}
                          className="overflow-hidden rounded-md border"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-muted/40 px-4 py-2">
                            <div className="flex items-center gap-2">
                              <Ship className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">
                                PO #{child.POGNro}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                · {formatDate(child.POGFechaCreado)}
                              </span>
                              <Badge
                                {...purchaseOrderUtils.estadoBadge(
                                  child.POGEstado,
                                )}
                              >
                                {purchaseOrderUtils.estadoLabel(
                                  child.POGEstado,
                                )}
                              </Badge>
                            </div>
                            <Button
                              variant="link"
                              className="h-auto p-0"
                              onClick={() =>
                                router.push(
                                  `/purchase-orders/${child.POGOrgSecuencia}`,
                                )
                              }
                            >
                              View
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>

                          {lines.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-muted-foreground">
                              No service lines yet
                            </p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                  <TableHead>Service</TableHead>
                                  <TableHead className="text-right">
                                    Unit price
                                  </TableHead>
                                  <TableHead className="text-right">
                                    Amount
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {lines.map((line) => {
                                  const agreed =
                                    purchaseOrderUtils.agreedPrice(line);
                                  return (
                                    <TableRow
                                      key={line.POUId}
                                      className={
                                        agreed != null
                                          ? "[&>td]:align-top"
                                          : undefined
                                      }
                                    >
                                      <TableCell>
                                        {line.POUDescripcion || "—"}
                                      </TableCell>
                                      <TableCell className="text-right tabular-nums">
                                        {line.POUValorUnitario != null
                                          ? formatearMoneda(
                                              Number(line.POUValorUnitario),
                                            )
                                          : "—"}
                                        {agreed != null && (
                                          <AgreedNote value={agreed} />
                                        )}
                                      </TableCell>
                                      <TableCell className="text-right tabular-nums">
                                        {line.POUValorUnitario != null
                                          ? formatearMoneda(
                                              purchaseOrderUtils.lineAmount(
                                                line,
                                              ),
                                            )
                                          : "—"}
                                        {agreed != null && (
                                          <AgreedNote
                                            value={purchaseOrderUtils.agreedLineAmount(
                                              line,
                                            )}
                                          />
                                        )}
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                                <TableRow className="hover:bg-transparent">
                                  <TableCell
                                    colSpan={2}
                                    className="text-right text-sm text-muted-foreground align-top"
                                  >
                                    Subtotal
                                  </TableCell>
                                  <TableCell className="text-right font-medium tabular-nums">
                                    {formatearMoneda(
                                      purchaseOrderUtils.itemsTotal(lines),
                                    )}
                                    {purchaseOrderUtils.hasPriceChange(
                                      lines,
                                    ) && (
                                      <AgreedTotalNote
                                        agreed={purchaseOrderUtils.agreedItemsTotal(
                                          lines,
                                        )}
                                        current={purchaseOrderUtils.itemsTotal(
                                          lines,
                                        )}
                                      />
                                    )}
                                  </TableCell>
                                </TableRow>
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap items-start justify-end gap-x-6 gap-y-1 border-t pt-3 text-sm">
                      <span className="text-muted-foreground">
                        Main order {formatearMoneda(ownTotal)} + Secondary
                        orders {formatearMoneda(secondaryTotal)}
                      </span>
                      <div className="text-right">
                        <span className="font-medium">
                          Landed order total{" "}
                          <span className="tabular-nums">
                            {formatearMoneda(ownTotal + secondaryTotal)}
                          </span>
                        </span>
                        {landedPriceChanged && (
                          <AgreedTotalNote
                            agreed={ownAgreedTotal + secondaryAgreedTotal}
                            current={ownTotal + secondaryTotal}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ),
              },
            ]
          : []),
        ...(isMain && isIssued
          ? [
              {
                title: "Package Lists",
                icon: <PackageOpen className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="space-y-3">
                    {packageLists.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 text-center">
                        No package lists yet. Register one when the goods
                        physically arrive — it receives the inventory at zero
                        cost, pending the supplier invoice.
                      </p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">
                              Quantity received
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {packageLists.map((pl) => {
                            const lines = pl.packageListU ?? [];
                            return (
                              <Fragment key={pl.PLGId}>
                                {/* Distinct header row per package list */}
                                <TableRow className="bg-muted/50 hover:bg-muted/50">
                                  <TableCell
                                    colSpan={2}
                                    className="font-medium"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                      <span className="flex items-center gap-2">
                                        <PackageOpen className="h-4 w-4 text-muted-foreground" />
                                        Package list #{pl.PLGNro} ·{" "}
                                        {formatDate(pl.PLGFechaRecepcion)}
                                        <Badge
                                          variant={
                                            pl.PLGEstado === "INVOICED"
                                              ? "default"
                                              : "secondary"
                                          }
                                        >
                                          {pl.PLGEstado === "INVOICED"
                                            ? "Invoiced"
                                            : "Pending invoice"}
                                        </Badge>
                                      </span>
                                      {pl.payableInvoice && (
                                        <Button
                                          variant="link"
                                          className="h-auto p-0"
                                          onClick={() =>
                                            router.push(
                                              `/accounts-payable/${pl.payableInvoice!.PIGOrgSecuencia}`,
                                            )
                                          }
                                        >
                                          Invoice #{pl.payableInvoice.PIGNro}
                                        </Button>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                                {lines.length === 0 ? (
                                  <TableRow>
                                    <TableCell
                                      colSpan={2}
                                      className="pl-8 text-sm text-muted-foreground"
                                    >
                                      No items recorded
                                    </TableCell>
                                  </TableRow>
                                ) : (
                                  lines.map((line) => {
                                    const item =
                                      line.PLUPurchaseOrderUId != null
                                        ? itemsById.get(
                                            line.PLUPurchaseOrderUId,
                                          )
                                        : undefined;
                                    const productName =
                                      item?.invcaruni?.CKDescripcion ||
                                      line.PLUDescripcion ||
                                      `Product #${line.PLUInvcaruniId}`;
                                    const unit =
                                      item?.invcaruni?.unidadDeMedida
                                        ?.UMDescripcion;
                                    return (
                                      <TableRow key={line.PLUId}>
                                        <TableCell className="pl-8">
                                          <div className="flex flex-col">
                                            <span className="font-medium text-foreground">
                                              {productName}
                                            </span>
                                            {supplierOrigin && (
                                              <span className="text-xs text-muted-foreground">
                                                Origin: {supplierOrigin}
                                              </span>
                                            )}
                                          </div>
                                        </TableCell>
                                        <TableCell className="text-right align-middle tabular-nums">
                                          <span className="font-medium">
                                            {line.PLUCantidad}
                                          </span>
                                          {unit && (
                                            <span className="ml-1 text-xs text-muted-foreground">
                                              {unit}
                                            </span>
                                          )}
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })
                                )}
                              </Fragment>
                            );
                          })}
                        </TableBody>
                      </Table>
                    )}
                  </div>
                ),
              },
            ]
          : []),
        // PDFs archived to S3 when the order was issued or re-issued.
        ...(isIssued || isVoided
          ? [
              {
                title: "Documents",
                icon: <FileText className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <DocumentList
                    documents={documentsData?.documents ?? []}
                    emptyMessage="No documents yet. The purchase order PDF is archived a moment after issuing."
                  />
                ),
              },
            ]
          : []),
      ]
    : [];

  // A voided order is read-only: no actions at all.
  const quickActions: EntityAction[] = po && !isVoided
    ? isDraft
      ? [
          {
            label: "Issue",
            icon: <Send className="h-4 w-4" />,
            onClick: handleIssue,
            variant: "default",
            disabled: busy || items.length === 0,
            disabledReason:
              items.length === 0 ? "Add at least one item first" : undefined,
          },
        ]
      : [
          // MAIN: receptions come first; the invoice is registered later from
          // the Payable Invoices module by selecting package lists.
          ...(isMain
            ? [
                {
                  label: "Register package list",
                  icon: <PackageOpen className="h-4 w-4" />,
                  onClick: () =>
                    router.push(
                      `/purchase-orders/${secuencia}/register-package-list`,
                    ),
                  variant: "default" as const,
                },
                // Edit items disappears entirely once goods have been received.
                ...(itemsEditable
                  ? [
                      {
                        label: "Edit items",
                        icon: <Pencil className="h-4 w-4" />,
                        onClick: () =>
                          router.push(
                            `/purchase-orders/${secuencia}/edit-items`,
                          ),
                        variant: "outline" as const,
                        disabled: busy,
                      },
                    ]
                  : []),
              ]
            : [
                po.payableInvoices && po.payableInvoices.length > 0
                  ? {
                      label: "View invoice",
                      icon: <FileText className="h-4 w-4" />,
                      onClick: () =>
                        router.push(
                          `/accounts-payable/${payableInvoices[0]!.PIGOrgSecuencia}`,
                        ),
                      variant: "outline" as const,
                    }
                  : {
                      label: "Register invoice",
                      icon: <FileText className="h-4 w-4" />,
                      onClick: () =>
                        router.push(
                          `/purchase-orders/${secuencia}/register-invoice`,
                        ),
                      variant: "default" as const,
                    },
                {
                  label: "Edit items",
                  icon: <Pencil className="h-4 w-4" />,
                  onClick: () =>
                    router.push(`/purchase-orders/${secuencia}/edit-items`),
                  variant: "outline" as const,
                  disabled: busy,
                },
              ]),
          {
            label: "Resend by email",
            icon: null,
            onClick: () => {},
            customRender: (
              <ResendDocumentButton
                documentLabel="purchase order"
                defaultEmails={[po.POGCorreo1, po.POGCorreo2]}
                onSend={(emails, internalCopies) =>
                  purchaseOrderApi.resend(secuencia, emails, internalCopies)
                }
              />
            ),
          },
          // Re-issue is hidden once the first package list is registered
          // (received goods reference the current PO lines).
          ...(hasReceptions
            ? []
            : [
                {
                  label: "Re-issue",
                  icon: <RefreshCw className="h-4 w-4" />,
                  onClick: handleReissue,
                  variant: "outline" as const,
                  disabled: busy,
                },
              ]),
          ...(canVoid
            ? [
                {
                  label: "Void",
                  icon: <Ban className="h-4 w-4" />,
                  onClick: () =>
                    setVoidTarget({
                      secuencia,
                      number: po.POGNro,
                      emails: [po.POGCorreo1, po.POGCorreo2],
                    }),
                  variant: "destructive" as const,
                  disabled: busy || voidBlockedReason !== undefined,
                  disabledReason: voidBlockedReason,
                },
              ]
            : []),
        ]
    : [];

  return (
    <>
    <EntityDetails
      title={po ? `Purchase Order #${po.POGNro}` : "Purchase Order Details"}
      subtitle={po?.mproved ? `Supplier: ${po.mproved.MPDescripcion}` : ""}
      sections={sections}
      isLoading={isLoading}
      error={error as Error | null}
      quickActions={quickActions}
      showEditButton={Boolean(isDraft)}
      showDeleteButton={Boolean(isDraft)}
      onEdit={() => router.push(`/purchase-orders/${secuencia}/edit`)}
      onDelete={handleDelete}
      notFoundMessage="The purchase order you are looking for does not exist or has been deleted."
      notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
      onBack={() => router.push("/purchase-orders")}
    />
    <EmailRecipientsDialog
      open={emailDialog !== null}
      onOpenChange={(open) => !open && setEmailDialog(null)}
      title={
        emailDialog === "reissue"
          ? "Re-issue purchase order"
          : "Issue purchase order"
      }
      description={
        emailDialog === "reissue"
          ? "The PDF will be regenerated with the current items and sent to the recipients below."
          : "The purchase order will be issued and sent to the recipients below."
      }
      defaultEmails={[po?.POGCorreo1, po?.POGCorreo2]}
      documentLabel="purchase order"
      confirmLabel={emailDialog === "reissue" ? "Re-issue & send" : "Issue & send"}
      allowSkipEmail
      skipEmailConfirmLabel={
        emailDialog === "reissue" ? "Re-issue without email" : "Issue without email"
      }
      onConfirm={emailDialog === "reissue" ? confirmReissue : confirmIssue}
    />
    <VoidPurchaseOrderDialog
      target={voidTarget}
      onClose={() => setVoidTarget(null)}
    />
    </>
  );
}
