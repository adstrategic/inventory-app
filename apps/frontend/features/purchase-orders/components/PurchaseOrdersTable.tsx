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
import { purchaseOrderUtils } from "../services/purchase-order-api";
import type { ServerPurchaseOrder } from "../types/server-types";

interface Props {
  purchaseOrders: ServerPurchaseOrder[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

function formatDate(value: string): string {
  const d = new Date(value);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

export function PurchaseOrdersTable({
  purchaseOrders,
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
            <TableHead>PO #</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Invoice</TableHead>
            <TableHead className="text-right">Actions</TableHead>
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
            purchaseOrders.map((po) => (
              <TableRow
                key={po.POGId}
                className="cursor-pointer"
                onClick={() =>
                  router.push(`/purchase-orders/${po.POGOrgSecuencia}`)
                }
              >
                <TableCell className="font-medium">{po.POGNro}</TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {purchaseOrderUtils.tipoLabel(po.POGTipo)}
                  </Badge>
                </TableCell>
                <TableCell>{po.mproved?.MPDescripcion ?? "—"}</TableCell>
                <TableCell>{formatDate(po.POGFechaCreado)}</TableCell>
                <TableCell>
                  <Badge
                    variant={po.POGEstado === "ISSUED" ? "default" : "secondary"}
                  >
                    {purchaseOrderUtils.estadoLabel(po.POGEstado)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {po.payableInvoices && po.payableInvoices.length > 0 ? (
                    <Badge variant="outline">Registered</Badge>
                  ) : po.packageLists &&
                    po.packageLists.some(
                      (pl) => pl.PLGEstado === "PENDING_COST",
                    ) ? (
                    <Badge variant="secondary">Pending cost</Badge>
                  ) : po.packageLists && po.packageLists.length > 0 ? (
                    <Badge variant="outline">Registered</Badge>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell
                  className="text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      router.push(`/purchase-orders/${po.POGOrgSecuencia}`)
                    }
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-muted-foreground">
          {totalItems} purchase order{totalItems === 1 ? "" : "s"}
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
