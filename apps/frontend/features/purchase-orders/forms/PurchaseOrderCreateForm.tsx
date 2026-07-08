"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProveedorSelector } from "@/components/shared/selectors/proveedor-selector";
import type { Proveedor } from "@/lib/api/proveedores";
import {
  purchaseOrderHeaderSchema,
  type PurchaseOrderHeaderFormData,
} from "../schemas/purchase-order-schema";
import { purchaseOrderApi } from "../services/purchase-order-api";
import { ParentPurchaseOrderSelect } from "../components/ParentPurchaseOrderSelect";
import type { ServerPurchaseOrder } from "../types/server-types";

function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

interface Props {
  /** When provided, the form edits this DRAFT purchase order instead of creating one. */
  purchaseOrder?: ServerPurchaseOrder;
  /** Extra content (e.g. the items editor) rendered below the header card. */
  itemsSlot?: ReactNode;
}

export function PurchaseOrderCreateForm({ purchaseOrder, itemsSlot }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isEditing = Boolean(purchaseOrder);

  const initialSupplier = (purchaseOrder?.mproved ??
    null) as unknown as Proveedor | null;

  const form = useForm<PurchaseOrderHeaderFormData>({
    resolver: zodResolver(purchaseOrderHeaderSchema),
    defaultValues: {
      POGTipo: purchaseOrder?.POGTipo ?? "MAIN",
      POGProveedorId:
        purchaseOrder?.POGProveedorId ?? (undefined as unknown as number),
      POGCorreo1: purchaseOrder?.POGCorreo1 ?? "",
      POGCorreo2: purchaseOrder?.POGCorreo2 ?? "",
      POGTelefono1: purchaseOrder?.POGTelefono1 ?? "",
      POGNroReferencia: purchaseOrder?.POGNroReferencia ?? "",
      POGObservaciones: purchaseOrder?.POGObservaciones ?? "",
      POGCiudadId: purchaseOrder?.POGCiudadId ?? undefined,
      POGParentPurchaseOrderId: purchaseOrder?.POGParentPurchaseOrderId ?? null,
      POGFechaCreado: purchaseOrder
        ? new Date(purchaseOrder.POGFechaCreado)
        : new Date(todayInputValue()),
    },
  });

  const tipo = form.watch("POGTipo");

  const onSupplierSelect = (supplier: Proveedor) => {
    // Always sync the supplier's contact details when a supplier is picked.
    form.setValue("POGCorreo1", supplier.MPCorreo1 || "", {
      shouldValidate: true,
    });
    form.setValue("POGCorreo2", supplier.MPCorreo2 || "");
    form.setValue("POGTelefono1", supplier.MPTelefono1 || "");
    if (supplier.ciudad?.id) {
      form.setValue("POGCiudadId", supplier.ciudad.id);
    }
  };

  const onSubmit = async (values: PurchaseOrderHeaderFormData) => {
    setSubmitting(true);
    const payload = {
      POGProveedorId: values.POGProveedorId,
      POGTipo: values.POGTipo,
      POGParentPurchaseOrderId:
        values.POGTipo === "SECONDARY"
          ? values.POGParentPurchaseOrderId
          : null,
      POGNroReferencia: values.POGNroReferencia || null,
      POGCorreo1: values.POGCorreo1,
      POGCorreo2: values.POGCorreo2 || null,
      POGTelefono1: values.POGTelefono1 || null,
      POGCiudadId: values.POGCiudadId ?? null,
      POGObservaciones: values.POGObservaciones || null,
      POGFechaCreado: values.POGFechaCreado.toISOString(),
    };
    try {
      if (isEditing && purchaseOrder) {
        await purchaseOrderApi.updateHeader(
          purchaseOrder.POGOrgSecuencia,
          payload,
        );
        toast.success("Purchase order updated");
        router.push(`/purchase-orders/${purchaseOrder.POGOrgSecuencia}`);
      } else {
        const po = await purchaseOrderApi.createHeader(payload);
        toast.success("Purchase order created");
        // Go straight to the edit page to add items.
        router.push(`/purchase-orders/${po.POGOrgSecuencia}/edit`);
      }
    } catch (err: any) {
      toast.error(
        err?.message ||
          (isEditing
            ? "Failed to update purchase order"
            : "Failed to create purchase order"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">
        {isEditing
          ? `Edit Purchase Order #${purchaseOrder?.POGNro}`
          : "New Purchase Order"}
      </h1>
      <Form {...form}>
        <form
          id="purchase-order-header-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Header</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Type */}
              <FormField
                control={form.control}
                name="POGTipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        if (v === "MAIN") {
                          form.setValue("POGParentPurchaseOrderId", null);
                        }
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MAIN">Main</SelectItem>
                        <SelectItem value="SECONDARY">Secondary</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Supplier */}
              <FormField
                control={form.control}
                name="POGProveedorId"
                render={({ field }) => (
                  <ProveedorSelector
                    field={field}
                    initialSupplier={initialSupplier}
                    onSupplierSelect={onSupplierSelect}
                  />
                )}
              />

              {/* Parent PO (only SECONDARY) */}
              {tipo === "SECONDARY" && (
                <FormField
                  control={form.control}
                  name="POGParentPurchaseOrderId"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Main Purchase Order *</FormLabel>
                      <ParentPurchaseOrderSelect
                        value={field.value}
                        onChange={field.onChange}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Reference */}
              <FormField
                control={form.control}
                name="POGNroReferencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Internal reference"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Created date */}
              <FormField
                control={form.control}
                name="POGFechaCreado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Created date *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        value={
                          field.value
                            ? new Date(field.value).toISOString().slice(0, 10)
                            : ""
                        }
                        onChange={(e) =>
                          field.onChange(new Date(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email 1 */}
              <FormField
                control={form.control}
                name="POGCorreo1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Supplier email *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="supplier@example.com"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email 2 */}
              <FormField
                control={form.control}
                name="POGCorreo2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Secondary email (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Phone */}
              <FormField
                control={form.control}
                name="POGTelefono1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="POGObservaciones"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </form>
      </Form>

      {/* Items editor is a separate form, so it must live outside the header form. */}
      {itemsSlot && <div className="mt-6">{itemsSlot}</div>}

      <div className="flex justify-end gap-2 mt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            router.push(
              isEditing && purchaseOrder
                ? `/purchase-orders/${purchaseOrder.POGOrgSecuencia}`
                : "/purchase-orders",
            )
          }
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="purchase-order-header-form"
          disabled={submitting}
        >
          {submitting
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
              ? "Save changes"
              : "Create draft"}
        </Button>
      </div>
    </div>
  );
}
