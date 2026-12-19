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
import { ExpenseCatalogSelector } from "@/components/shared/selectors/expense-catalog-selector";
import type { ExpenseCatalog } from "@/features/catalogo-gastos";
import { formatearMoneda } from "@/lib/utils";
import {
  useAddPurchaseOrderItem,
  useUpdatePurchaseOrderItem,
  useRemovePurchaseOrderItem,
} from "../hooks/usePurchaseOrders";
import { purchaseOrderUtils } from "../services/purchase-order-api";
import type { ServerPurchaseOrderItem } from "../types/server-types";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";
import { NumericFormat } from "react-number-format";

interface Props {
  secuencia: number;
  tipo: "MAIN" | "SECONDARY";
  items: ServerPurchaseOrderItem[];
  /** Supplier's origin country — restricts the product list to matching origin. */
  paisId?: number;
}

interface AddItemForm {
  POUInvcaruniId: number | undefined;
  POUCatalogoGastosId: number | undefined;
  POUDescripcion: string;
  POUCantidad: number | undefined;
  POUValorUnitario: number | undefined;
}

export function PurchaseOrderItemsEditor({
  secuencia,
  tipo,
  items,
  paisId,
}: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQty, setEditQty] = useState<string>("");
  const [editPrice, setEditPrice] = useState<string>("");
  const [editDesc, setEditDesc] = useState<string>("");
  const [editCatalogoGastosId, setEditCatalogoGastosId] = useState<
    number | undefined
  >(undefined);
  const [editExpense, setEditExpense] = useState<ExpenseCatalog | null>(null);
  const isMain = tipo === "MAIN";
  const total = purchaseOrderUtils.itemsTotal(items);

  const addItem = useAddPurchaseOrderItem();
  const updateItem = useUpdatePurchaseOrderItem();
  const removeItem = useRemovePurchaseOrderItem();
  // Item mutations invalidate the PO detail query, so the `items` prop refreshes
  // from the cache without any local state to keep in sync.
  const busy =
    addItem.isPending || updateItem.isPending || removeItem.isPending;

  const startEdit = (item: ServerPurchaseOrderItem) => {
    setEditingId(item.POUId);
    setEditQty(item.POUCantidad != null ? String(item.POUCantidad) : "");
    setEditPrice(
      item.POUValorUnitario != null ? String(item.POUValorUnitario) : "",
    );
    setEditDesc(item.POUDescripcion ?? "");
    setEditCatalogoGastosId(item.POUCatalogoGastosId ?? undefined);
    setEditExpense(
      item.catalogoGastos
        ? {
            CGId: item.catalogoGastos.CGId,
            CGOrganizationId: "",
            CGOrgSecuencia: item.catalogoGastos.CGOrgSecuencia,
            CGDescripcion: item.catalogoGastos.CGDescripcion,
            CGPrecioPublico: Number(item.catalogoGastos.CGPrecioPublico),
            creadoOModificado: "",
            usuario: "",
          }
        : null,
    );
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditQty("");
    setEditPrice("");
    setEditDesc("");
    setEditCatalogoGastosId(undefined);
    setEditExpense(null);
  };

  const handleUpdate = async (item: ServerPurchaseOrderItem) => {
    if (isMain) {
      const qty = editQty === "" ? NaN : Number(editQty);
      if (!Number.isFinite(qty) || qty <= 0) {
        toast.error("Enter a quantity greater than 0");
        return;
      }
    } else if (!editCatalogoGastosId) {
      toast.error("Select an expense");
      return;
    }
    const price = editPrice === "" ? NaN : Number(editPrice);
    if (editPrice !== "" && (!Number.isFinite(price) || price < 0)) {
      toast.error("Enter a valid unit price");
      return;
    }
    try {
      await updateItem.mutateAsync({
        secuencia,
        itemId: item.POUId,
        data: {
          POUInvcaruniId: item.POUInvcaruniId ?? null,
          POUCatalogoGastosId: isMain ? null : (editCatalogoGastosId ?? null),
          POUDescripcion: isMain ? item.POUDescripcion : editDesc,
          POUCantidad: isMain ? Number(editQty) : null,
          POUValorUnitario: editPrice === "" ? null : price,
        },
      });
      cancelEdit();
    } catch (err: any) {
      toast.error(err?.message || "Failed to update item");
    }
  };

  const form = useForm<AddItemForm>({
    defaultValues: {
      POUInvcaruniId: undefined,
      POUCatalogoGastosId: undefined,
      POUDescripcion: "",
      POUCantidad: undefined,
      POUValorUnitario: undefined,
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
    if (!isMain && !values.POUCatalogoGastosId) {
      toast.error("Select an expense");
      return;
    }
    if (values.POUValorUnitario != null && values.POUValorUnitario < 0) {
      toast.error("Enter a valid unit price");
      return;
    }
    try {
      await addItem.mutateAsync({
        secuencia,
        data: {
          POUInvcaruniId: isMain ? values.POUInvcaruniId : null,
          POUCatalogoGastosId: isMain ? null : values.POUCatalogoGastosId,
          POUDescripcion: values.POUDescripcion,
          POUCantidad: isMain ? values.POUCantidad : null,
          POUValorUnitario: values.POUValorUnitario ?? null,
        },
      });
      form.reset({
        POUInvcaruniId: undefined,
        POUCatalogoGastosId: undefined,
        POUDescripcion: "",
        POUCantidad: undefined,
        POUValorUnitario: undefined,
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to add item");
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      await removeItem.mutateAsync({ secuencia, itemId });
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove item");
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
            <TableHead className="text-right">Unit price</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={isMain ? 6 : 5} className="text-center py-6">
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
                      <ExpenseCatalogSelector
                        field={{
                          value: editCatalogoGastosId,
                          onChange: (value) =>
                            setEditCatalogoGastosId(value ?? undefined),
                        }}
                        initialExpense={editExpense}
                        placeholder="Select expense..."
                        onExpenseSelect={(expense) => {
                          setEditDesc(expense.CGDescripcion);
                          setEditExpense(expense);
                          // Prefill the price ONCE on selection. Never re-apply
                          // reactively, so clearing the input keeps it empty.
                          setEditPrice(String(Number(expense.CGPrecioPublico)));
                        }}
                      />
                    ) : (
                      item.POUDescripcion
                    )}
                  </TableCell>
                  {isMain && (
                    <TableCell className="text-right">
                      {isEditing ? (
                        <NumericFormat
                          value={editQty}
                          onValueChange={(values) => {
                            setEditQty(values.value);
                          }}
                          placeholder="0,00"
                          thousandSeparator="."
                          decimalSeparator=","
                          decimalScale={2}
                          customInput={Input}
                          {...numericFormatSelectAllIfZero(editQty)}
                        />
                      ) : (
                        (item.POUCantidad ?? "—")
                      )}
                    </TableCell>
                  )}
                  <TableCell className="text-right">
                    {isEditing ? (
                      <NumericFormat
                        value={editPrice}
                        onValueChange={(values) => {
                          setEditPrice(values.value);
                        }}
                        placeholder="0,00"
                        thousandSeparator="."
                        decimalSeparator=","
                        decimalScale={2}
                        customInput={Input}
                        {...numericFormatSelectAllIfZero(editPrice)}
                      />
                    ) : item.POUValorUnitario != null ? (
                      formatearMoneda(Number(item.POUValorUnitario))
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {item.POUValorUnitario != null
                      ? formatearMoneda(purchaseOrderUtils.lineAmount(item))
                      : "—"}
                  </TableCell>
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
          {items.length > 0 && (
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableCell
                colSpan={isMain ? 4 : 3}
                className="text-right font-medium"
              >
                Negotiated total
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {purchaseOrderUtils.hasUnpricedItems(items)
                  ? "—"
                  : formatearMoneda(total)}
              </TableCell>
              <TableCell />
            </TableRow>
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
                {/* <Input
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
                /> */}
                <NumericFormat
                  value={form.watch("POUCantidad") ?? ""}
                  onValueChange={(values) => {
                    form.setValue("POUCantidad", values.floatValue);
                  }}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  customInput={Input}
                  {...numericFormatSelectAllIfZero(
                    form.watch("POUCantidad") ?? "",
                  )}
                />
              </div>
            </>
          ) : (
            <div className="min-w-[280px] flex-1">
              <label className="text-sm font-medium">Expense</label>
              <FormField
                control={form.control}
                name="POUCatalogoGastosId"
                render={({ field }) => (
                  <ExpenseCatalogSelector
                    field={field}
                    initialExpense={null}
                    placeholder="Select expense..."
                    onExpenseSelect={(expense) => {
                      form.setValue("POUDescripcion", expense.CGDescripcion);
                      // Prefill the price ONCE on selection. Never re-apply
                      // reactively, so clearing the input keeps it empty.
                      form.setValue(
                        "POUValorUnitario",
                        Number(expense.CGPrecioPublico),
                      );
                    }}
                  />
                )}
              />
            </div>
          )}
          <div className="w-36">
            <label className="text-sm font-medium">Unit price</label>
            {/* <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Negotiated"
              value={form.watch("POUValorUnitario") ?? ""}
              onChange={(e) =>
                form.setValue(
                  "POUValorUnitario",
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
            /> */}
            <NumericFormat
              value={form.watch("POUValorUnitario") ?? ""}
              onValueChange={(values) => {
                form.setValue("POUValorUnitario", values.floatValue);
              }}
              placeholder="0,00"
              thousandSeparator="."
              decimalSeparator=","
              decimalScale={2}
              customInput={Input}
              {...numericFormatSelectAllIfZero(
                form.watch("POUValorUnitario") ?? "",
              )}
            />
          </div>
          <Button type="submit" disabled={busy}>
            <Plus className="mr-2 h-4 w-4" />
            Add item
          </Button>
        </form>
      </Form>
    </div>
  );
}
