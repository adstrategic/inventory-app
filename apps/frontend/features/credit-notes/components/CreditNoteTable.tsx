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
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import { EstadoFactura } from "@/features/facturas/types/server-types";
import { CreditNote } from "../types/server-types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Eye, MoreHorizontal } from "lucide-react";
import { TablePagination } from "../../../components/shared/TablePagination";
import { format } from "date-fns";

interface CreditNoteTableProps {
  creditNotes: CreditNote[];
  isLoading: boolean;
  // Pagination props
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const CreditNoteTable = ({
  creditNotes,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: CreditNoteTableProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4">
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (creditNotes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No credit notes found
      </div>
    );
  }

  const getStatusBadge = (estado: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      ACTIVE: "default",
      PAID: "secondary",
      OVERDUE: "destructive",
      VOIDED: "outline",
    };
    return variants[estado] || "outline";
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="py-4">
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Credit Note #</TableHead>
              <TableHead>Original Invoice</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creditNotes.map((note) => (
              <TableRow key={note.MCId}>
                <TableCell className="font-medium">
                  {note.MCNroDocumento}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/invoices/${note.facturag.FGOrgSecuencia}`}
                    className="text-blue-600 hover:underline"
                  >
                    #{note.facturag.FGNro}
                  </Link>
                </TableCell>
                <TableCell>{note.facturag.cltemae.CRazonSocial}</TableCell>
                <TableCell>
                  {note.MCFecha
                    ? format(new Date(note.MCFecha), "MMM dd, yyyy")
                    : "N/A"}
                </TableCell>
                <TableCell className="font-medium text-red-600">
                  {formatCurrency(Number(note.MCValor))}
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadge(note.facturag.FGEstado)}>
                    {getInvoiceStatusLabel(
                      note.facturag.FGEstado as EstadoFactura,
                    )}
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
                          href={`/credit-note/${note.MCSecuencia}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View details
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
        emptyMessage="No credit notes found"
        itemLabel="credit notes"
      />
    </div>
  );
};
