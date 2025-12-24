"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReturnItem } from "../types/server-types";
import { DispatchOrderReturnItemRow } from "./DispatchOrderReturnItemRow";

interface DispatchOrderReturnItemsTableProps {
  items: ReturnItem[];
  onUpdate: (itemId: number, cantidadDevuelta: number) => Promise<void>;
  isUpdating: boolean;
}

export function DispatchOrderReturnItemsTable({
  items,
  onUpdate,
  isUpdating,
}: DispatchOrderReturnItemsTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No items available for return
      </div>
    );
  }

  // Calculate total quantity to return
  const totalToReturn = items.reduce(
    (sum, item) => sum + item.cantidadADevolver,
    0
  );

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">Product</TableHead>
              <TableHead className="w-[150px]">Lot</TableHead>
              <TableHead className="w-[200px]">Quantity to Return</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <DispatchOrderReturnItemRow
                key={`${item.DOUId}-${item.lote}`}
                item={item}
                onUpdate={onUpdate}
                isUpdating={isUpdating}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      {totalToReturn > 0 && (
        <div className="text-sm text-muted-foreground text-right">
          Total items to return: {totalToReturn}
        </div>
      )}
    </div>
  );
}


