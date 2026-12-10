"use client";

import Link from "next/link";
import { Ban, Edit, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TablePagination } from "@/components/shared/TablePagination";
import { formatearFecha } from "@/lib/utils";
import { purchaseOrderUtils } from "../services/purchase-order-api";
import type { ServerPurchaseOrder } from "../types/server-types";
import type { VoidPurchaseOrderTarget } from "./VoidPurchaseOrderDialog";

interface Props {
  purchaseOrders: ServerPurchaseOrder[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onDelete?: (target: { sequence: number; number: number }) => void;
  /** Omitted for users who may not void. */
  onVoid?: (target: VoidPurchaseOrderTarget) => void;
}

export function PurchaseOrdersTable({
  purchaseOrders,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  onDelete,
  onVoid,
}: Props) {
  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>PO #</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Invoice</TableHead>
            <TableHead className="w-[80px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8">
                Loading...
              </TableCell>
            </TableRow>
          ) : purchaseOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8">
                No purchase orders found
              </TableCell>
            </TableRow>
          ) : (
            purchaseOrders.map((po) => {
              const isDraft = po.POGEstado === "DRAFT";
              const isIssued = po.POGEstado === "ISSUED";
              const hasReceptions = (po.packageLists?.length ?? 0) > 0;
              return (
                <TableRow key={po.POGId}>
                  <TableCell className="font-medium">{po.POGNro}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {purchaseOrderUtils.tipoLabel(po.POGTipo)}
                    </Badge>
                  </TableCell>
                  <TableCell>{po.mproved?.MPDescripcion ?? "—"}</TableCell>
                  <TableCell>{formatearFecha(po.POGFechaCreado)}</TableCell>
                  <TableCell>
                    <Badge {...purchaseOrderUtils.estadoBadge(po.POGEstado)}>
                      {purchaseOrderUtils.estadoLabel(po.POGEstado)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {po.payableInvoices && po.payableInvoices.length > 0 ? (
                      <Badge variant="outline">Registered</Badge>
                    ) : po.packageLists &&
                      po.packageLists.some(
                        (pl) => pl.PLGEstado === "PENDING_INVOICE",
                      ) ? (
                      <Badge variant="secondary">Pending cost</Badge>
                    ) : po.packageLists && po.packageLists.length > 0 ? (
                      <Badge variant="outline">Registered</Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/purchase-orders/${po.POGOrgSecuencia}`}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View details
                          </Link>
                        </DropdownMenuItem>

                        {isDraft && (
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/purchase-orders/${po.POGOrgSecuencia}/edit`}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                        )}

                        {isIssued && !hasReceptions && (
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/purchase-orders/${po.POGOrgSecuencia}/edit-items`}
                            >
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit items
                            </Link>
                          </DropdownMenuItem>
                        )}

                        {isIssued && onVoid && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() =>
                                onVoid({
                                  secuencia: po.POGOrgSecuencia,
                                  number: po.POGNro,
                                  emails: [po.POGCorreo1, po.POGCorreo2],
                                })
                              }
                            >
                              <Ban className="mr-2 h-4 w-4" />
                              Void
                            </DropdownMenuItem>
                          </>
                        )}

                        {isDraft && onDelete && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() =>
                                onDelete({
                                  sequence: po.POGOrgSecuencia,
                                  number: po.POGNro,
                                })
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <div className="p-4">
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={onPageChange}
          emptyMessage="No purchase orders found"
          itemLabel="purchase orders"
        />
      </div>
    </div>
  );
}
