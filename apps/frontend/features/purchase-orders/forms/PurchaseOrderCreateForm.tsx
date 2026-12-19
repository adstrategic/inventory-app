"use client";

import { useMemo, useState, type ReactNode } from "react";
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
import { Separator } from "@/components/ui/separator";
import { FormHeader, SingleDatePicker } from "@/components/forms";
import { ProveedorSelector } from "@/components/shared/selectors/proveedor-selector";
import { usePeriodo } from "@/lib/context/periodo-context";
import type { Proveedor } from "@/lib/api/proveedores";
import {
  purchaseOrderHeaderSchema,
  type PurchaseOrderHeaderFormData,
} from "../schemas/purchase-order-schema";
import {
  useCreatePurchaseOrderHeader,
  useUpdatePurchaseOrderHeader,
} from "../hooks/usePurchaseOrders";
import { ParentPurchaseOrderSelect } from "../components/ParentPurchaseOrderSelect";
import type { ServerPurchaseOrder } from "../types/server-types";
import {
  OPEN_PRICE_TERM,
  purchaseOrderUtils,
} from "../services/purchase-order-api";

type NegotiationMode = "NONE" | "OPEN_PRICE" | "CUSTOM";

/** Which option the saved negotiation terms correspond to. */
function negotiationModeOf(terms?: string | null): NegotiationMode {
  if (purchaseOrderUtils.isOpenPrice(terms)) return "OPEN_PRICE";
  return terms?.trim() ? "CUSTOM" : "NONE";
}

interface Props {
  /** When provided, the form edits this DRAFT purchase order instead of creating one. */
  purchaseOrder?: ServerPurchaseOrder;
  /** Extra content (e.g. the items editor) rendered below the header card. */
  itemsSlot?: ReactNode;
}

export function PurchaseOrderCreateForm({ purchaseOrder, itemsSlot }: Props) {
  const router = useRouter();
  const isEditing = Boolean(purchaseOrder);

  const createHeader = useCreatePurchaseOrderHeader();
  const updateHeader = useUpdatePurchaseOrderHeader();
  const submitting = createHeader.isPending || updateHeader.isPending;

  // Bound the created-date picker to the active accounting period, as the
  // dispatch order form does.
  const { mes: periodoMes, ano: periodoAno } = usePeriodo();
  const periodoBounds = useMemo(() => {
    const year = 2000 + periodoAno;
    const monthIdx = periodoMes - 1;
    return {
      fromDate: new Date(year, monthIdx, 1),
      toDate: new Date(year, periodoMes, 0),
      defaultMonth: new Date(year, monthIdx, 1),
    };
  }, [periodoMes, periodoAno]);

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
      POGContacto: purchaseOrder?.POGContacto ?? "",
      POGObservaciones: purchaseOrder?.POGObservaciones ?? "",
      POGFechaEnvio: purchaseOrder?.POGFechaEnvio ?? "",
      POGTerminosPago: purchaseOrder?.POGTerminosPago ?? "",
      POGTerminoVenta: purchaseOrder?.POGTerminoVenta ?? "",
      POGTerminosNegociacion: purchaseOrder?.POGTerminosNegociacion ?? "",
      POGCiudadId: purchaseOrder?.POGCiudadId ?? undefined,
      POGParentPurchaseOrderId: purchaseOrder?.POGParentPurchaseOrderId ?? null,
      POGFechaCreado: purchaseOrder
        ? new Date(purchaseOrder.POGFechaCreado)
        : new Date(),
    },
  });

  const tipo = form.watch("POGTipo");
  const [negotiationMode, setNegotiationMode] = useState<NegotiationMode>(
    () => negotiationModeOf(purchaseOrder?.POGTerminosNegociacion),
  );

  const onSupplierSelect = (supplier: Proveedor) => {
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
    const payload = {
      POGProveedorId: values.POGProveedorId,
      POGTipo: values.POGTipo,
      POGParentPurchaseOrderId:
        values.POGTipo === "SECONDARY"
          ? values.POGParentPurchaseOrderId
          : null,
      POGCorreo1: values.POGCorreo1,
      POGCorreo2: values.POGCorreo2 || null,
      POGTelefono1: values.POGTelefono1 || null,
      POGCiudadId: values.POGCiudadId ?? null,
      POGContacto: values.POGContacto || null,
      POGObservaciones: values.POGObservaciones || null,
      POGFechaCreado: values.POGFechaCreado.toISOString(),
      POGFechaEnvio: values.POGFechaEnvio || null,
      POGTerminosPago: values.POGTerminosPago || null,
      POGTerminoVenta: values.POGTerminoVenta || null,
      POGTerminosNegociacion:
        negotiationMode === "OPEN_PRICE"
          ? OPEN_PRICE_TERM
          : negotiationMode === "CUSTOM"
            ? values.POGTerminosNegociacion?.trim() || null
            : null,
    };
    try {
      if (isEditing && purchaseOrder) {
        await updateHeader.mutateAsync({
          secuencia: purchaseOrder.POGOrgSecuencia,
          data: payload,
        });
        toast.success("Purchase order updated");
        router.push(`/purchase-orders/${purchaseOrder.POGOrgSecuencia}`);
      } else {
        const po = await createHeader.mutateAsync(payload);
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
    }
  };

  const backHref =
    isEditing && purchaseOrder
      ? `/purchase-orders/${purchaseOrder.POGOrgSecuencia}`
      : "/purchase-orders";

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <FormHeader
        title={
          isEditing
            ? `Edit Purchase Order #${purchaseOrder?.POGNro}`
            : "New Purchase Order"
        }
        description="Order inventory and services from your suppliers"
        backHref={backHref}
      />
      <Separator />

      <Form {...form}>
        <form
          id="purchase-order-header-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Purchase Order Information</CardTitle>
              {isEditing && (
                <Button
                  type="submit"
                  form="purchase-order-header-form"
                  disabled={submitting}
                  className="min-w-[120px]"
                >
                  {submitting ? "Saving..." : "Save changes"}
                </Button>
              )}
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

              {/* Created date */}
              <FormField
                control={form.control}
                name="POGFechaCreado"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Created date *</FormLabel>
                    <FormControl>
                      <SingleDatePicker
                        value={field.value}
                        onChange={field.onChange}
                        fromDate={periodoBounds.fromDate}
                        toDate={periodoBounds.toDate}
                        defaultMonth={periodoBounds.defaultMonth}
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

              {/* Contact person */}
              <FormField
                control={form.control}
                name="POGContacto"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact person (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Who to reach at the supplier"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Negotiated terms — free text, printed on the purchase order PDF */}
              <div className="md:col-span-2 pt-2">
                <p className="text-sm font-medium">Negotiated terms</p>
                <p className="text-xs text-muted-foreground">
                  Printed on the purchase order sent to the supplier. Blank
                  terms are left off the document.
                </p>
              </div>

              <FormField
                control={form.control}
                name="POGFechaEnvio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ship date</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="e.g. 1 container every week (3/14/25 to 4/14/25)"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="POGTerminosPago"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pay terms</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="e.g. 30 Days"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="POGTerminoVenta"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sale term</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="e.g. C.I.F"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="POGTerminosNegociacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Negotiation terms</FormLabel>
                    <Select
                      value={negotiationMode}
                      onValueChange={(v) => {
                        const mode = v as NegotiationMode;
                        setNegotiationMode(mode);
                        // Open Price is stored as its fixed text; switching to
                        // Custom starts from a blank input, never "Open Price".
                        field.onChange(
                          mode === "OPEN_PRICE" ? OPEN_PRICE_TERM : "",
                        );
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select terms" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NONE">None</SelectItem>
                        <SelectItem value="OPEN_PRICE">
                          {OPEN_PRICE_TERM}
                        </SelectItem>
                        <SelectItem value="CUSTOM">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    {negotiationMode === "CUSTOM" && (
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Write the negotiation terms"
                        aria-label="Custom negotiation terms"
                      />
                    )}
                    {negotiationMode === "OPEN_PRICE" && (
                      <p className="text-xs text-muted-foreground">
                        Prices can be left blank: they print as &quot;-&quot;
                        and are set by the supplier invoice. Package lists can
                        be registered without a price.
                      </p>
                    )}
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
      {itemsSlot}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(backHref)}
          disabled={submitting}
        >
          Cancel
        </Button>
        {isEditing && purchaseOrder ? (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              router.push(`/purchase-orders/${purchaseOrder.POGOrgSecuencia}`)
            }
            className="min-w-[120px]"
          >
            Preview
          </Button>
        ) : (
          <Button
            type="submit"
            form="purchase-order-header-form"
            disabled={submitting}
            className="min-w-[120px]"
          >
            {submitting ? "Creating..." : "Create draft"}
          </Button>
        )}
      </div>
    </div>
  );
}
