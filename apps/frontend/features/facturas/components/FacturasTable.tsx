"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {
  Eye,
  MoreHorizontal,
  Edit,
  Trash2,
  Send,
  Truck,
  RotateCcw,
  DollarSign,
  FileText,
  Download,
  XCircle,
} from "lucide-react";
import facturaApi, { facturaUtils } from "../services/factura-api";
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import { TablePagination } from "@/components/shared/TablePagination";
import { EstadoFactura, Factura } from "../types/server-types";
import { useState } from "react";
import {
  formatearFecha,
  formatearMoneda,
  getDaysFromDueDate,
} from "@/lib/utils";
import {
  usePaymentManager,
  useDebitNoteManager,
  useCreditNoteManager,
  useCreditNoteWithReturnManager,
  PaymentFormModal,
  DebitNoteFormModal,
  CreditNoteFormModal,
  CreditNoteWithReturnDialog,
} from "../mov-cxc";
import { useInvoiceVoid } from "../hooks/useInvoiceVoid";
import { useInvoiceUnvoid } from "../hooks/useInvoiceUnvoid";
import { InvoiceVoidModal } from "./InvoiceVoidModal";
import { InvoiceUnvoidModal } from "./InvoiceUnvoidModal";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface DispatchOrdersTableProps {
  facturas: Factura[];
  isLoading: boolean;
  onDelete?: (factura: { sequence: number; number: number }) => void;
  /** TODO(test): remove — dev-only invoice PDF download per row */
  showTestInvoicePdfDownload?: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const FacturasTable = ({
  facturas,
  isLoading,
  onDelete,
  showTestInvoicePdfDownload = false,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: DispatchOrdersTableProps) => {
  const [invoicePdfDownloadingSecuencia, setInvoicePdfDownloadingSecuencia] =
    useState<number | null>(null);

  // Payment and Debit Note managers
  const paymentManager = usePaymentManager();
  const debitNoteManager = useDebitNoteManager();
  const creditNoteManager = useCreditNoteManager();
  const creditNoteWithReturnManager = useCreditNoteWithReturnManager();
  const invoiceVoid = useInvoiceVoid();
  const invoiceUnvoid = useInvoiceUnvoid();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex items-center space-x-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (facturas.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No invoices found
      </div>
    );
  }

  return (
    <div className="py-4">
      <ScrollArea>
        <Table className="w-max">
          <TableHeader>
            <TableRow>
              <TableHead>Invoice Number</TableHead>
              <TableHead>Original Load</TableHead>
              <TableHead>Purchase Order</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Issued Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {facturas.map((factura) => {
              const isActive = factura.FGEstado === EstadoFactura.ACTIVE;
              const isPaid = factura.FGEstado === EstadoFactura.PAID;
              const isOverdue = factura.FGEstado === EstadoFactura.OVERDUE;
              const isVoided = factura.FGEstado === EstadoFactura.VOIDED;
              const { days: daysFromDue, isOverdue30 } = getDaysFromDueDate(
                factura.FGFechaVencimiento,
              );
              const showRedAmounts = (isActive || isOverdue) && isOverdue30;

              const getStatusBadgeVariant = () => {
                if (isActive) return "outline";
                if (isPaid) return "default";
                if (isOverdue) return "default";
                if (isVoided) return "destructive";
                return "default";
              };

              const getStatusBadgeClassName = () => {
                if (isActive) return "border-yellow-500 text-yellow-700";
                if (isPaid) return "bg-blue-600 text-white";
                if (isOverdue) return "bg-red-600 text-white";
                if (isVoided) return "bg-gray-600 text-white";
              };

              return (
                <TableRow key={factura.FGId}>
                  <TableCell className="font-medium">
                    #{factura.FGNro}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        factura.FGFacturaDeSaldo
                          ? "bg-blue-700 text-white"
                          : "bg-green-700 text-white"
                      }
                    >
                      {factura.FGFacturaDeSaldo
                        ? "Initial load"
                        : "Dispatch order"}
                    </Badge>
                  </TableCell>
                  <TableCell>{factura.FGPurchaseOrder || "N/A"}</TableCell>
                  <TableCell>
                    {factura.cltemae.CRazonSocial
                      ? `${factura.cltemae.CRazonSocial}`
                      : "N/A"}
                  </TableCell>
                  <TableCell>{factura.vendedor?.VNombre || "N/A"}</TableCell>
                  <TableCell>
                    {formatearFecha(factura.FGFechaCreado, { conTiempo: true })}
                  </TableCell>
                  <TableCell>
                    {formatearFecha(factura.FGFechaVencimiento, {
                      conTiempo: true,
                    })}
                  </TableCell>
                  <TableCell>
                    {isPaid ? (
                      "Paid"
                    ) : daysFromDue === null ? (
                      "—"
                    ) : daysFromDue < 0 ? (
                      <span className="text-blue-600">
                        (-{Math.abs(daysFromDue)})
                      </span>
                    ) : (
                      <span className="text-red-600">({daysFromDue})</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        showRedAmounts
                          ? "text-red-600 font-medium"
                          : "text-muted-foreground"
                      }
                    >
                      {formatearMoneda(factura.FGValorTotalNeto)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        showRedAmounts
                          ? "text-red-600 font-medium"
                          : "text-muted-foreground"
                      }
                    >
                      {formatearMoneda(factura.FGSaldo)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusBadgeVariant()}
                      className={getStatusBadgeClassName()}
                    >
                      {getInvoiceStatusLabel(factura.FGEstado)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open Menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            className="text-green-800"
                            href={`/invoices/${factura.FGOrgSecuencia}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        {showTestInvoicePdfDownload && (
                          <DropdownMenuItem
                            className="text-muted-foreground"
                            disabled={invoicePdfDownloadingSecuencia !== null}
                            onClick={async () => {
                              try {
                                setInvoicePdfDownloadingSecuencia(
                                  factura.FGOrgSecuencia,
                                );
                                await facturaApi.downloadFacturaPDF(
                                  factura.FGOrgSecuencia,
                                );
                              } catch (err) {
                                console.error(
                                  "Test invoice PDF download failed:",
                                  err,
                                );
                              } finally {
                                setInvoicePdfDownloadingSecuencia(null);
                              }
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download invoice PDF (test)
                          </DropdownMenuItem>
                        )}
                        {!isVoided && !isPaid && (
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() =>
                              invoiceVoid.openModal({
                                id: factura.FGId,
                                number: factura.FGNro,
                              })
                            }
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Void
                          </DropdownMenuItem>
                        )}
                        {isVoided && (
                          <DropdownMenuItem
                            onClick={() =>
                              invoiceUnvoid.openModal({
                                id: factura.FGId,
                                number: factura.FGNro,
                              })
                            }
                          >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Unvoid
                          </DropdownMenuItem>
                        )}
                        {/* Only show transaction menu items if invoice is not PAID or voided */}
                        {!isPaid && !isVoided && (
                          <>
                            <DropdownMenuItem
                              className="text-green-600"
                              onClick={() =>
                                paymentManager.open(
                                  factura.FGId,
                                  new Date(factura.FGFechaCreado),
                                  factura.FGPago,
                                )
                              }
                            >
                              <DollarSign className="h-4 w-4 mr-2" />
                              Add payment
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-orange-600"
                              onClick={() =>
                                debitNoteManager.open(
                                  factura.FGId,
                                  new Date(factura.FGFechaCreado),
                                )
                              }
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              Debit Note
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-blue-600"
                              onClick={() =>
                                creditNoteManager.open(
                                  factura.FGId,
                                  new Date(factura.FGFechaCreado),
                                )
                              }
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              Credit Note
                            </DropdownMenuItem>

                            {!factura.FGFacturaDeSaldo && (
                              <DropdownMenuItem
                                className="text-purple-600"
                                onClick={() =>
                                  creditNoteWithReturnManager.open(
                                    factura.FGId,
                                    new Date(factura.FGFechaCreado),
                                  )
                                }
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Return inventory
                              </DropdownMenuItem>
                            )}
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* Pagination Controls */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
        emptyMessage="No dispatch orders found"
        itemLabel="dispatch orders"
      />

      {/* Dispatch Dialog */}
      {/* {selectedDispatchOrderSequence !== null && (
        <FacturaDialog
          open={dispatchDialogOpen}
          onOpenChange={(open) => {
            setDispatchDialogOpen(open);
            if (!open) {
              setSelectedDispatchOrderSequence(null);
            }
          }}
          dispatchOrderSequence={selectedDispatchOrderSequence}
          onSuccess={() => {
            onDispatch?.();
          }}
        />
      )} */}

      {/* Payment Modal */}
      <PaymentFormModal
        isOpen={paymentManager.isOpen}
        onClose={paymentManager.close}
        form={paymentManager.form}
        onSubmit={paymentManager.onSubmit}
        isLoading={paymentManager.isMutating}
        invoiceCreatedAt={paymentManager.invoiceCreatedAt}
      />

      {/* Debit Note Modal */}
      <DebitNoteFormModal
        isOpen={debitNoteManager.isOpen}
        onClose={debitNoteManager.close}
        form={debitNoteManager.form}
        onSubmit={debitNoteManager.onSubmit}
        isLoading={debitNoteManager.isMutating}
        invoiceCreatedAt={debitNoteManager.invoiceCreatedAt}
      />

      {/* Credit Note Modal */}
      <CreditNoteFormModal
        isOpen={creditNoteManager.isOpen}
        onClose={creditNoteManager.close}
        form={creditNoteManager.form}
        onSubmit={creditNoteManager.onSubmit}
        isLoading={creditNoteManager.isMutating}
        invoiceCreatedAt={creditNoteManager.invoiceCreatedAt}
      />

      {/* Credit Note with Return Dialog */}
      {facturas.length > 0 && (
        <CreditNoteWithReturnDialog
          open={creditNoteWithReturnManager.isOpen}
          onOpenChange={creditNoteWithReturnManager.close}
          facturaId={creditNoteWithReturnManager.facturaId || 0}
          form={creditNoteWithReturnManager.form}
          onSubmit={creditNoteWithReturnManager.onSubmit}
          isLoading={creditNoteWithReturnManager.isMutating}
          invoiceCreatedAt={creditNoteWithReturnManager.invoiceCreatedAt}
        />
      )}

      <InvoiceVoidModal
        isOpen={invoiceVoid.isModalOpen}
        onClose={invoiceVoid.closeModal}
        onConfirm={invoiceVoid.handleConfirm}
        invoiceNumber={invoiceVoid.selectedInvoice?.number ?? null}
        isVoiding={invoiceVoid.isVoiding}
      />

      <InvoiceUnvoidModal
        isOpen={invoiceUnvoid.isModalOpen}
        onClose={invoiceUnvoid.closeModal}
        onConfirm={invoiceUnvoid.handleConfirm}
        invoiceNumber={invoiceUnvoid.selectedInvoice?.number ?? null}
        isUnvoiding={invoiceUnvoid.isUnvoiding}
      />
    </div>
  );
};
