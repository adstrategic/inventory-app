"use client";

import Link from "next/link";
import { Calculator, Eye, MoreHorizontal } from "lucide-react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TablePagination } from "@/components/shared/TablePagination";
import { formatearFecha } from "@/lib/utils";
import { purchaseOrderUtils } from "@/features/purchase-orders/services/purchase-order-api";
import type { ServerPurchaseOrder } from "../types/server-types";

interface Props {
  purchaseOrders: ServerPurchaseOrder[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function LiquidationsTable({
  purchaseOrders,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: Props) {
  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>PO #</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Receptions</TableHead>
            <TableHead className="w-[80px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8">
                Loading...
              </TableCell>
            </TableRow>
          ) : purchaseOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8">
                No main purchase orders found
              </TableCell>
            </TableRow>
          ) : (
            purchaseOrders.map((po) => {
              const receptions = po.packageLists?.length ?? 0;
              return (
                <TableRow key={po.POGId}>
                  <TableCell className="font-medium">{po.POGNro}</TableCell>
                  <TableCell>{po.mproved?.MPDescripcion ?? "—"}</TableCell>
                  <TableCell>{formatearFecha(po.POGFechaCreado)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        po.POGEstado === "ISSUED" ? "default" : "secondary"
                      }
                    >
                      {purchaseOrderUtils.estadoLabel(po.POGEstado)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {receptions > 0 ? (
                      <Badge variant="outline">
                        {receptions} package list{receptions === 1 ? "" : "s"}
                      </Badge>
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
                          <Link href={`/liquidations/${po.POGOrgSecuencia}`}>
                            <Calculator className="mr-2 h-4 w-4" />
                            Liquidate
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/purchase-orders/${po.POGOrgSecuencia}`}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View purchase order
                          </Link>
                        </DropdownMenuItem>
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
          emptyMessage="No main purchase orders found"
          itemLabel="purchase orders"
        />
      </div>
    </div>
  );
}
