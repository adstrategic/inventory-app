"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Download,
  FileText,
  Mail,
  Package,
  PackageOpen,
  Pencil,
  RefreshCw,
  Send,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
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
import { usePurchaseOrder } from "../hooks/usePurchaseOrders";
import {
  purchaseOrderApi,
  purchaseOrderUtils,
} from "../services/purchase-order-api";

function formatDate(value?: string | null): string {
  if (!value) return "N/A";
  const d = new Date(value);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

export function PurchaseOrderDetails({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: po, isLoading, error } = usePurchaseOrder(secuencia);

  const [busy, setBusy] = useState(false);

  const isDraft = po?.POGEstado === "DRAFT";
  const isIssued = po?.POGEstado === "ISSUED";
  const isMain = po?.POGTipo === "MAIN";
  const items = po?.purchaseOrderU ?? [];
  const packageLists = po?.packageLists ?? [];
  const payableInvoices = po?.payableInvoices ?? [];
  // Items are locked once goods have been received against the order.
  const itemsEditable = isIssued && packageLists.length === 0;

  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["purchaseOrders", "detail", secuencia],
    });
    queryClient.invalidateQueries({ queryKey: ["purchaseOrders", "list"] });
  };

  const handleIssue = async () => {
    if (items.length === 0) {
      toast.error("Add at least one item before issuing");
      return;
    }
    setBusy(true);
    try {
      await purchaseOrderApi.issue(secuencia);
      toast.success("Purchase order issued and sent to the supplier");
      refresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to issue purchase order");
    } finally {
      setBusy(false);
    }
  };

  const handleReissue = async () => {
    if (
      !window.confirm(
        "Re-issue this purchase order? The PDF will be regenerated with the current items and re-sent to the supplier.",
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await purchaseOrderApi.reissue(secuencia);
      toast.success("Purchase order re-issued and re-sent to the supplier");
      refresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to re-issue purchase order");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this draft purchase order?")) return;
    setBusy(true);
    try {
      await purchaseOrderApi.remove(secuencia);
      toast.success("Purchase order deleted");
      router.push("/purchase-orders");
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete purchase order");
    } finally {
      setBusy(false);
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
            ...(po.POGNroReferencia
              ? [
                  {
                    label: "Reference",
                    value: po.POGNroReferencia,
                    icon: <FileText className="h-4 w-4 text-muted-foreground" />,
                  },
                ]
              : []),
            ...(po.POGTipo === "SECONDARY" && po.parent
              ? [
                  {
                    label: "Main Purchase Order",
                    value: `#${po.parent.POGNro}`,
                    icon: <FileText className="h-4 w-4 text-muted-foreground" />,
                  },
                ]
              : []),
            ...(po.POGObservaciones
              ? [
                  {
                    label: "Notes",
                    value: po.POGObservaciones,
                    icon: <FileText className="h-4 w-4 text-muted-foreground" />,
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
                    <TableHead className="text-right">Quantity</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isMain ? 3 : 2}
                      className="text-center py-6"
                    >
                      No items
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.POUId}>
                      <TableCell>{item.POUNro}</TableCell>
                      <TableCell>
                        {isMain
                          ? item.invcaruni?.CKDescripcion || "N/A"
                          : item.POUDescripcion}
                      </TableCell>
                      {isMain && (
                        <TableCell className="text-right">
                          {item.POUCantidad ?? "N/A"}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          ),
        },
        ...(isMain && !isDraft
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
                            <TableHead>#</TableHead>
                            <TableHead>Reception date</TableHead>
                            <TableHead className="text-right">Items</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Invoice</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {packageLists.map((pl) => (
                            <TableRow key={pl.PLGId}>
                              <TableCell>#{pl.PLGNro}</TableCell>
                              <TableCell>
                                {formatDate(pl.PLGFechaRecepcion)}
                              </TableCell>
                              <TableCell className="text-right">
                                {pl.packageListU?.length ?? 0}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    pl.PLGEstado === "COSTED"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {pl.PLGEstado === "COSTED"
                                    ? "Costed"
                                    : "Pending cost"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {pl.payableInvoice ? (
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
                                ) : (
                                  "—"
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </div>
                ),
              },
            ]
          : []),
      ]
    : [];

  const quickActions: EntityAction[] = po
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
          {
            label: "Download PDF",
            icon: <Download className="h-4 w-4" />,
            onClick: () => purchaseOrderApi.downloadPDF(secuencia),
            variant: "outline",
          },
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
                {
                  label: "Edit items",
                  icon: <Pencil className="h-4 w-4" />,
                  onClick: () =>
                    router.push(`/purchase-orders/${secuencia}/edit-items`),
                  variant: "outline" as const,
                  disabled: busy || !itemsEditable,
                  disabledReason: !itemsEditable
                    ? "Items are locked after the first package list is registered"
                    : undefined,
                },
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
            label: "Re-issue",
            icon: <RefreshCw className="h-4 w-4" />,
            onClick: handleReissue,
            variant: "outline",
            disabled: busy,
          },
        ]
    : [];

  return (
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
  );
}
