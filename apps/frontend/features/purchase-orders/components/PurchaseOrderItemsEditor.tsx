"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Trash2, Plus, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { purchaseOrderApi } from "../services/purchase-order-api";
import type { ServerPurchaseOrderItem } from "../types/server-types";

interface Props {
  secuencia: number;
  tipo: "MAIN" | "SECONDARY";
  items: ServerPurchaseOrderItem[];
  onItemsChange: (items: ServerPurchaseOrderItem[]) => void;
  /** Supplier's origin country — restricts the product list to matching origin. */
  paisId?: number;
}

interface AddItemForm {
  POUInvcaruniId: number | undefined;
  POUDescripcion: string;
  POUCantidad: number | undefined;
}

export function PurchaseOrderItemsEditor({
  secuencia,
  tipo,
  items,
  onItemsChange,
  paisId,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQty, setEditQty] = useState<string>("");
  const [editDesc, setEditDesc] = useState<string>("");
  const isMain = tipo === "MAIN";

  const startEdit = (item: ServerPurchaseOrderItem) => {
    setEditingId(item.POUId);
    setEditQty(item.POUCantidad != null ? String(item.POUCantidad) : "");
    setEditDesc(item.POUDescripcion ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditQty("");
    setEditDesc("");
  };

  const handleUpdate = async (item: ServerPurchaseOrderItem) => {
    if (isMain) {
      const qty = editQty === "" ? NaN : Number(editQty);
      if (!Number.isFinite(qty) || qty <= 0) {
        toast.error("Enter a quantity greater than 0");
        return;
      }
    } else if (!editDesc.trim()) {
      toast.error("Enter a description");
      return;
    }
    setBusy(true);
    try {
      const updated = await purchaseOrderApi.updateItem(secuencia, item.POUId, {
        POUInvcaruniId: item.POUInvcaruniId ?? null,
        POUDescripcion: isMain ? item.POUDescripcion : editDesc,
        POUCantidad: isMain ? Number(editQty) : null,
      });
      onItemsChange(updated);
      cancelEdit();
    } catch (err: any) {
      toast.error(err?.message || "Failed to update item");
    } finally {
      setBusy(false);
    }
  };

  const form = useForm<AddItemForm>({
    defaultValues: {
      POUInvcaruniId: undefined,
      POUDescripcion: "",
      POUCantidad: undefined,
    },
  });

  const handleAdd = async (values: AddItemForm) => {
    if (isMain && !values.POUInvcaruniId) {
      toast.error("Select a product");
      return;
    }
    if (isMain && (!values.POUCantidad || values.POUCantidad <= 0)) {
      toast.error("Enter a quantity");
      return;
    }
    if (!isMain && !values.POUDescripcion.trim()) {
      toast.error("Enter a description");
      return;
    }
    setBusy(true);
    try {
      const updated = await purchaseOrderApi.addItem(secuencia, {
        POUInvcaruniId: isMain ? values.POUInvcaruniId : null,
        POUDescripcion: values.POUDescripcion,
        POUCantidad: isMain ? values.POUCantidad : null,
      });
      onItemsChange(updated);
      form.reset({
        POUInvcaruniId: undefined,
        POUDescripcion: "",
        POUCantidad: undefined,
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to add item");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (itemId: number) => {
    setBusy(true);
    try {
      const updated = await purchaseOrderApi.removeItem(secuencia, itemId);
      onItemsChange(updated);
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove item");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>{isMain ? "Product" : "Service description"}</TableHead>
            {isMain && <TableHead className="text-right">Quantity</TableHead>}
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={isMain ? 4 : 3} className="text-center py-6">
                No items yet
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const isEditing = editingId === item.POUId;
              return (
                <TableRow key={item.POUId}>
                  <TableCell>{item.POUNro}</TableCell>
                  <TableCell>
                    {isMain ? (
                      item.invcaruni?.CKDescripcion || "—"
                    ) : isEditing ? (
                      <Input
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full"
                      />
                    ) : (
                      item.POUDescripcion
                    )}
                  </TableCell>
                  {isMain && (
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editQty}
                          onChange={(e) => setEditQty(e.target.value)}
                          className="w-24 ml-auto text-right"
                        />
                      ) : (
                        (item.POUCantidad ?? "—")
                      )}
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {isEditing ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busy}
                            onClick={() => handleUpdate(item)}
                          >
                            <Check className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busy}
                            onClick={cancelEdit}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busy || editingId !== null}
                            onClick={() => startEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busy || editingId !== null}
                            onClick={() => handleRemove(item.POUId)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleAdd)}
          className="flex flex-wrap items-end gap-3 border-t pt-4"
        >
          {isMain ? (
            <>
              <div className="min-w-[240px] flex-1">
                <FormField
                  control={form.control}
                  name="POUInvcaruniId"
                  render={({ field }) => (
                    <ProductoSelector
                      field={field}
                      initialProduct={null}
                      showLabel
                      label="Product"
                      paisId={paisId}
                    />
                  )}
                />
              </div>
              <div className="w-32">
                <label className="text-sm font-medium">Quantity</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.watch("POUCantidad") ?? ""}
                  onChange={(e) =>
                    form.setValue(
                      "POUCantidad",
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                />
              </div>
            </>
          ) : (
            <div className="min-w-[280px] flex-1">
              <label className="text-sm font-medium">Service description</label>
              <Input
                value={form.watch("POUDescripcion") ?? ""}
                onChange={(e) =>
                  form.setValue("POUDescripcion", e.target.value)
                }
                placeholder="e.g. Freight, customs, packaging..."
              />
            </div>
          )}
          <Button type="submit" disabled={busy}>
            <Plus className="mr-2 h-4 w-4" />
            Add item
          </Button>
        </form>
      </Form>
    </div>
  );
}
