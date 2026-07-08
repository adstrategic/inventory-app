"use client";

import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { payableInvoiceUtils } from "../services/payable-invoice-api";
import type { ServerPayableInvoice } from "../types/server-types";

interface Props {
  invoices: ServerPayableInvoice[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

export function PayableInvoicesTable({
  invoices,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: Props) {
  const router = useRouter();

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice #</TableHead>
            <TableHead>Supplier inv. #</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>PO #</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8">
                Loading...
              </TableCell>
            </TableRow>
          ) : invoices.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8">
                No payable invoices found
              </TableCell>
            </TableRow>
          ) : (
            invoices.map((inv) => (
              <TableRow
                key={inv.PIGId}
                className="cursor-pointer"
                onClick={() =>
                  router.push(`/accounts-payable/${inv.PIGOrgSecuencia}`)
                }
              >
                <TableCell className="font-medium">{inv.PIGNro}</TableCell>
                <TableCell>{inv.PIGNroFactura ?? "—"}</TableCell>
                <TableCell>{inv.mproved?.MPDescripcion ?? "—"}</TableCell>
                <TableCell>
                  {inv.purchaseOrderG?.POGNro ??
                    (inv.purchaseOrders && inv.purchaseOrders.length > 0
                      ? inv.purchaseOrders
                          .map((link) => link.purchaseOrderG?.POGNro)
                          .filter(Boolean)
                          .join(", ")
                      : "—")}
                </TableCell>
                <TableCell>{formatDate(inv.PIGFechaCreado)}</TableCell>
                <TableCell className="text-right">
                  {Number(inv.PIGSaldo).toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={inv.PIGEstado === "PAID" ? "default" : "secondary"}
                  >
                    {payableInvoiceUtils.estadoLabel(inv.PIGEstado)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-muted-foreground">
          {totalItems} invoice{totalItems === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
