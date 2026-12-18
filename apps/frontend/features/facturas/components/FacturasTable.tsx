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
  ChevronUp,
  ChevronDown,
  XCircle,
} from "lucide-react";
import facturaApi, { facturaUtils } from "../services/factura-api";
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import { TablePagination } from "@/components/shared/TablePagination";
import { EstadoFactura, Factura } from "../types/server-types";
import { useMemo, useState } from "react";
import {
  cn,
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

type SortKey =
  | "invoiceNumber"
  | "originalLoad"
  | "purchaseOrder"
  | "client"
  | "vendor"
  | "issuedDate"
  | "dueDate"
  | "due"
  | "totalAmount"
  | "balance"
  | "status";

function getFacturaSortValue(factura: Factura, key: SortKey): string | number {
  switch (key) {
    case "invoiceNumber":
      return factura.FGNro;
    case "originalLoad":
      return factura.FGFacturaDeSaldo ? 1 : 0;
    case "purchaseOrder":
      return factura.FGPurchaseOrder ?? "";
    case "client":
      return factura.cltemae?.CRazonSocial ?? "";
    case "vendor":
      return factura.vendedor?.VNombre ?? "";
    case "issuedDate":
      return Date.parse(factura.FGFechaCreado);
    case "dueDate":
      return Date.parse(factura.FGFechaVencimiento);
    case "due": {
      if (factura.FGEstado === EstadoFactura.PAID) {
        return Number.NEGATIVE_INFINITY;
      }
      const { days } = getDaysFromDueDate(factura.FGFechaVencimiento);
      return days ?? Number.POSITIVE_INFINITY;
    }
    case "totalAmount":
      return factura.FGValorTotalAjustado;
    case "balance":
      return factura.FGSaldo;
    case "status":
      return factura.FGEstado;
  }
}

function sortFacturas(
  items: Factura[],
  sortKey: SortKey,
  sortAsc: boolean,
): Factura[] {
  return [...items].sort((a, b) => {
    const aVal = getFacturaSortValue(a, sortKey);
    const bVal = getFacturaSortValue(b, sortKey);

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }

    return sortAsc
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });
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
  const [sortKey, setSortKey] = useState<SortKey>("issuedDate");
  const [sortAsc, setSortAsc] = useState(false);

  // Payment and Debit Note managers
  const paymentManager = usePaymentManager();
  const debitNoteManager = useDebitNoteManager();
  const creditNoteManager = useCreditNoteManager();
  const creditNoteWithReturnManager = useCreditNoteWithReturnManager();
  const invoiceVoid = useInvoiceVoid();
  const invoiceUnvoid = useInvoiceUnvoid();

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const displayData = useMemo(
    () => sortFacturas(facturas, sortKey, sortAsc),
    [facturas, sortKey, sortAsc],
  );

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => (
    <div className="flex flex-col ml-1">
      <ChevronUp
        size={10}
        className={cn(
          "-mb-1 cursor-pointer",
          sortKey === columnKey && sortAsc
            ? "text-[#1B5E3C]"
            : "text-gray-400 hover:text-gray-600",
        )}
        onClick={(e) => {
          e.stopPropagation();
          setSortKey(columnKey);
          setSortAsc(true);
        }}
      />
      <ChevronDown
        size={10}
        className={cn(
          "cursor-pointer",
          sortKey === columnKey && !sortAsc
            ? "text-[#1B5E3C]"
            : "text-gray-400 hover:text-gray-600",
        )}
        onClick={(e) => {
          e.stopPropagation();
          setSortKey(columnKey);
          setSortAsc(false);
        }}
      />
    </div>
  );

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
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("invoiceNumber")}
              >
                <div className="flex items-center">
                  Invoice Number <SortIcon columnKey="invoiceNumber" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("originalLoad")}
              >
                <div className="flex items-center">
                  Original Load <SortIcon columnKey="originalLoad" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("purchaseOrder")}
              >
                <div className="flex items-center">
                  Purchase Order <SortIcon columnKey="purchaseOrder" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("client")}
              >
                <div className="flex items-center">
                  Client <SortIcon columnKey="client" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("vendor")}
              >
                <div className="flex items-center">
                  Vendor <SortIcon columnKey="vendor" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("issuedDate")}
              >
                <div className="flex items-center">
                  Issued Date <SortIcon columnKey="issuedDate" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("dueDate")}
              >
                <div className="flex items-center">
                  Due Date <SortIcon columnKey="dueDate" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("due")}
              >
                <div className="flex items-center">
                  Due <SortIcon columnKey="due" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("totalAmount")}
              >
                <div className="flex items-center">
                  Total Amount <SortIcon columnKey="totalAmount" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("balance")}
              >
                <div className="flex items-center">
                  Balance <SortIcon columnKey="balance" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("status")}
              >
                <div className="flex items-center">
                  Status <SortIcon columnKey="status" />
                </div>
              </TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayData.map((factura) => {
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
                      {formatearMoneda(factura.FGValorTotalAjustado)}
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
                                fromDispatchOrder: !factura.FGFacturaDeSaldo,
                              })
                            }
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Void
                          </DropdownMenuItem>
                        )}
                        {isVoided && factura.FGFacturaDeSaldo && (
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
        returnsInventory={invoiceVoid.selectedInvoice?.fromDispatchOrder ?? false}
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
