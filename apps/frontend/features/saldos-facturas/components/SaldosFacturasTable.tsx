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
  XCircle,
  RotateCcw,
} from "lucide-react";
import { facturaUtils } from "../services/saldos-factura-api";
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import { TablePagination } from "@/components/shared/TablePagination";
import { EstadoFactura, Factura } from "../types/server-types";
import { useInvoiceVoid } from "@/features/facturas/hooks/useInvoiceVoid";
import { useInvoiceUnvoid } from "@/features/facturas/hooks/useInvoiceUnvoid";
import { InvoiceVoidModal } from "@/features/facturas/components/InvoiceVoidModal";
import { InvoiceUnvoidModal } from "@/features/facturas/components/InvoiceUnvoidModal";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import LoadingComponent from "@/components/loading-component";

interface SaldosFacturasTableProps {
  facturas: Factura[];
  isLoading: boolean;
  onDelete?: (factura: { sequence: number; number: number }) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const SaldosFacturasTable = ({
  facturas,
  isLoading,
  onDelete,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: SaldosFacturasTableProps) => {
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
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice Number</TableHead>
              <TableHead>Purchase Order</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issued Date</TableHead>
              <TableHead>Vendor</TableHead>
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
              const hasCXC = (factura.movCXC?.length ?? 0) > 0;
              const canDelete = !isVoided && !isPaid && !hasCXC;
              const canVoid = !isVoided && !isPaid;
              const isEditable = !isVoided && !hasCXC;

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
                  <TableCell>{factura.FGPurchaseOrder || "N/A"}</TableCell>
                  <TableCell>{factura.cltemae.CRazonSocial || "N/A"}</TableCell>
                  <TableCell>
                    {formatearFecha(factura.FGFechaCreado, { conTiempo: true })}
                  </TableCell>
                  <TableCell>{factura.vendedor?.VNombre || "N/A"}</TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">
                      {formatearMoneda(factura.FGValorTotalAjustado)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">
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
                            href={`/balance-invoices/${factura.FGOrgSecuencia}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        {isEditable && (
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/balance-invoices/edit/${factura.FGOrgSecuencia}`}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {canDelete && onDelete && (
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() =>
                              onDelete({
                                sequence: factura.FGOrgSecuencia,
                                number: factura.FGNro,
                              })
                            }
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        )}
                        {canVoid && (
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
