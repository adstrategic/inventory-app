"use client";

import {
  Control,
  FieldArrayWithId,
  UseFormSetValue,
  useWatch,
} from "react-hook-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";
import type {
  DispatchOrder,
  ServerDispatchOrderItem,
} from "../../types/server-types";
import { DispatchOrderItemRow } from "./DispatchOrderItemRow";

interface DispatchOrderItemsTableProps {
  orderId: number;
  fields: FieldArrayWithId<DispatchOrderFormData, "dispatchOrderU", "id">[];
  control: Control<DispatchOrderFormData>;
  setValue: UseFormSetValue<DispatchOrderFormData>;
  onRemove: (index: number) => void;
  DOGPago: "CONTADO" | "CANJE" | "CREDITO";
  details?: DispatchOrder["dispatchOrderU"];
  manualLotSelection: "MANUAL" | "AUTOMATICO";
  isEmitted?: boolean;
}

export function DispatchOrderItemsTable({
  orderId,
  fields,
  control,
  setValue,
  onRemove,
  DOGPago,
  details,
  manualLotSelection,
  isEmitted = false,
}: DispatchOrderItemsTableProps) {
  const formItems = useWatch({ control, name: "dispatchOrderU" });

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">Product</TableHead>
            <TableHead className="w-[180px]">Dispatch as</TableHead>
            <TableHead className="w-[200px]">Lot</TableHead>
            <TableHead className="w-[100px]">Quantity</TableHead>
            <TableHead className="w-[100px]">Pallets</TableHead>
            <TableHead className="w-[120px]">Unit Price</TableHead>
            <TableHead className="w-[100px]">Discount (%)</TableHead>
            {/* <TableHead className="w-[80px]">Has VAT</TableHead> */}
            <TableHead className="w-[80px]">Reserve</TableHead>
            <TableHead className="w-[120px]">Avg KG/Unit</TableHead>
            <TableHead className="w-[120px]">Total KG</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fields.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={11}
                className="text-center text-muted-foreground"
              >
                No items added yet
              </TableCell>
            </TableRow>
          ) : (
            fields.map((field, index) => {
              // Match server item by DOUId so row order (form order) is preserved
              const formRow = formItems?.[index];
              const existingItem: ServerDispatchOrderItem | undefined =
                formRow?.DOUId != null
                  ? details?.find((d) => d.DOUId === formRow.DOUId)
                  : undefined;
              const stableKey = existingItem?.DOUId
                ? `item-${existingItem.DOUId}`
                : field.id;

              return (
                <DispatchOrderItemRow
                  key={stableKey}
                  orderId={orderId}
                  field={field}
                  index={index}
                  control={control}
                  setValue={setValue}
                  onRemove={onRemove}
                  DOGPago={DOGPago}
                  details={details}
                  existingItem={existingItem}
                  manualLotSelection={manualLotSelection}
                  isEmitted={isEmitted}
                />
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
