"use client";

import { useCallback, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerPayableInvoiceSchema,
  type PayableInvoicePackageListFormData,
  type RegisterPayableInvoiceFormData,
} from "../../schemas/payable-invoice-schema";
import type {
  ServerEligiblePackageList,
  ServerEligiblePackageListItem,
  ServerEligiblePurchaseOrder,
} from "../../types/server-types";

/** Unit cost the goods actually entered inventory at. */
function receptionPriceOf(item: ServerEligiblePackageListItem): number {
  const price = Number(item.receptionPrice);
  return Number.isFinite(price) ? price : 0;
}

/**
 * Maps a selected package list to a priced form group, seeded with the prices
 * the goods were received at — the supplier usually bills what was negotiated,
 * so leaving these untouched is the common case and costs nothing to process.
 */
function toFormPackageList(
  po: ServerEligiblePurchaseOrder,
  pl: ServerEligiblePackageList,
): PayableInvoicePackageListFormData {
  return {
    PLGId: pl.PLGId,
    PLGNro: pl.PLGNro,
    POGNro: po.POGNro,
    PLGFechaRecepcion: pl.PLGFechaRecepcion,
    entryPeriod: pl.entryPeriod,
    lineas: pl.packageListU.map((item) => ({
      PLUId: item.PLUId,
      descripcion: item.invcaruni?.CKDescripcion || item.PLUDescripcion,
      cantidad: Number(item.PLUCantidad),
      receptionPrice: receptionPriceOf(item),
      vrUnitario: receptionPriceOf(item),
    })),
  };
}

/**
 * Form state for registering a payable invoice from package lists.
 *
 * Purchase-order and package-list selection drives the `packageLists` field
 * array: selecting adds a priced group (seeded from the PO price), deselecting
 * removes it. Prices the user already edited survive a re-selection of other
 * package lists because existing groups are never rebuilt.
 */
export function usePayableInvoiceForm() {
  const form = useForm<RegisterPayableInvoiceFormData>({
    resolver: zodResolver(registerPayableInvoiceSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      PIGNroFactura: "",
      PIGFechaCreado: new Date(),
      PIGFechaVencimiento: null,
      packageLists: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "packageLists",
  });

  // Selected purchase orders, kept alongside the form so the selector can show
  // their pending package lists.
  const [selectedPOs, setSelectedPOs] = useState<ServerEligiblePurchaseOrder[]>(
    [],
  );

  const selectedPlgIds = new Set(fields.map((group) => group.PLGId));

  const addPackageList = useCallback(
    (po: ServerEligiblePurchaseOrder, pl: ServerEligiblePackageList) => {
      append(toFormPackageList(po, pl), { shouldFocus: false });
    },
    [append],
  );

  const removePackageList = useCallback(
    (PLGId: number) => {
      const index = form
        .getValues("packageLists")
        .findIndex((group) => group.PLGId === PLGId);
      if (index >= 0) remove(index);
    },
    [form, remove],
  );

  const togglePackageList = useCallback(
    (po: ServerEligiblePurchaseOrder, pl: ServerEligiblePackageList) => {
      const exists = form
        .getValues("packageLists")
        .some((group) => group.PLGId === pl.PLGId);
      if (exists) removePackageList(pl.PLGId);
      else addPackageList(po, pl);
    },
    [form, addPackageList, removePackageList],
  );

  const togglePurchaseOrder = useCallback(
    (po: ServerEligiblePurchaseOrder) => {
      // The field-array updates run outside the state updater — an updater can
      // be invoked more than once and must stay free of side effects.
      const isSelected = selectedPOs.some((p) => p.POGId === po.POGId);

      if (isSelected) {
        // Deselecting a PO drops its package lists from the invoice.
        for (const pl of po.packageLists) removePackageList(pl.PLGId);
        setSelectedPOs((prev) => prev.filter((p) => p.POGId !== po.POGId));
        return;
      }

      // A PO with exactly one pending package list is included automatically.
      if (po.packageLists.length === 1) {
        addPackageList(po, po.packageLists[0]!);
      }
      setSelectedPOs((prev) => [...prev, po]);
    },
    [selectedPOs, addPackageList, removePackageList],
  );

  return {
    form,
    fields,
    selectedPOs,
    selectedPlgIds,
    togglePurchaseOrder,
    togglePackageList,
  };
}
