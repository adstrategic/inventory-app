"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Eye,
  MoreHorizontal,
  Banknote,
  FileMinus,
  FilePlus,
} from "lucide-react";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  SortableTableHead,
  type SortOrder,
} from "@/components/shared/SortableTableHead";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { payableInvoiceUtils } from "../services/payable-invoice-api";
import type { PayableInvoiceSortKey } from "../services/payable-invoice-api";
import type { ServerPayableInvoice } from "../types/server-types";
import {
  usePaymentManager,
  useCreditNoteManager,
  useDebitNoteManager,
  PaymentFormModal,
  CreditNoteFormModal,
  DebitNoteFormModal,
} from "../mov-cxp";

interface PayableInvoicesTableProps {
  invoices: ServerPayableInvoice[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  sortBy: PayableInvoiceSortKey;
  sortOrder: SortOrder;
  onSort: (key: PayableInvoiceSortKey, order?: SortOrder) => void;
}

/** An invoice can cover several POs — via the join, or the legacy direct link. */
function coveredPurchaseOrders(invoice: ServerPayableInvoice): string {
  const fromLinks = (invoice.purchaseOrders ?? [])
    .map((link) => link.purchaseOrderG?.POGNro)
    .filter((nro): nro is number => nro != null);

  if (fromLinks.length > 0) {
    return fromLinks.map((nro) => `#${nro}`).join(", ");
  }
  return invoice.purchaseOrderG ? `#${invoice.purchaseOrderG.POGNro}` : "—";
}

export function PayableInvoicesTable({
  invoices,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  sortBy,
  sortOrder,
  onSort,
}: PayableInvoicesTableProps) {
  const paymentManager = usePaymentManager();
  const creditNoteManager = useCreditNoteManager();
  const debitNoteManager = useDebitNoteManager();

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

  if (invoices.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No payable invoices found
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableTableHead
                label="Invoice #"
                columnKey="PIGNro"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Supplier inv. #"
                columnKey="PIGNroFactura"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Supplier"
                columnKey="supplier"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              {/* Aggregated across the PO join — not sortable in SQL */}
              <TableHead>PO #</TableHead>
              <SortableTableHead
                label="Date"
                columnKey="PIGFechaCreado"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Due date"
                columnKey="PIGFechaVencimiento"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Total Amount"
                columnKey="PIGValorTotalAjustado"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
                className="text-right"
              />
              <SortableTableHead
                label="Balance"
                columnKey="PIGSaldo"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
                className="text-right"
              />
              <SortableTableHead
                label="Status"
                columnKey="PIGEstado"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const isActive = invoice.PIGEstado === "ACTIVE";
              const invoiceDate = new Date(invoice.PIGFechaCreado);

              return (
                <TableRow key={invoice.PIGId}>
                  <TableCell className="font-medium">
                    #{invoice.PIGNro}
                  </TableCell>
                  <TableCell>{invoice.PIGNroFactura ?? "—"}</TableCell>
                  <TableCell>{invoice.mproved?.MPDescripcion ?? "—"}</TableCell>
                  <TableCell>{coveredPurchaseOrders(invoice)}</TableCell>
                  <TableCell>
                    {formatearFecha(invoice.PIGFechaCreado)}
                  </TableCell>
                  <TableCell>
                    {invoice.PIGFechaVencimiento
                      ? formatearFecha(invoice.PIGFechaVencimiento)
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatearMoneda(Number(invoice.PIGValorTotalAjustado))}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatearMoneda(Number(invoice.PIGSaldo))}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={payableInvoiceUtils.estadoBadgeVariant(
                        invoice.PIGEstado,
                      )}
                      className={payableInvoiceUtils.estadoBadgeClassName(
                        invoice.PIGEstado,
                      )}
                    >
                      {payableInvoiceUtils.estadoLabel(invoice.PIGEstado)}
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
                            href={`/accounts-payable/${invoice.PIGOrgSecuencia}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={!isActive}
                          onClick={() =>
                            paymentManager.open(
                              invoice.PIGOrgSecuencia,
                              invoiceDate,
                            )
                          }
                        >
                          <Banknote className="h-4 w-4 mr-2" />
                          Register payment
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={!isActive}
                          onClick={() =>
                            creditNoteManager.open(
                              invoice.PIGOrgSecuencia,
                              invoiceDate,
                            )
                          }
                        >
                          <FileMinus className="h-4 w-4 mr-2" />
                          Credit note
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={!isActive}
                          onClick={() =>
                            debitNoteManager.open(
                              invoice.PIGOrgSecuencia,
                              invoiceDate,
                            )
                          }
                        >
                          <FilePlus className="h-4 w-4 mr-2" />
                          Debit note
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
        emptyMessage="No payable invoices found"
        itemLabel="payable invoices"
      />

      {/* Movement modals — registering a payment or note never leaves the list */}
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
