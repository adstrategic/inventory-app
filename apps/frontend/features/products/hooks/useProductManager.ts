"use client";

import { useState, useEffect } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productFormSchema,
  type ProductFormData,
  type ActualizarProductoData,
  transformFromApiFormat,
} from "../schemas/product-form-schema";
import { useProduct } from "./useProducts";
import { useCrearProducto, useActualizarProducto } from "./useProducts";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { useToast } from "@/hooks/use-toast";

interface UseProductManagerOptions {
  onAfterSubmit?: () => void;
}

export function useProductManager(options?: UseProductManagerOptions) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [productSequence, setProductSequence] = useState<number | null>(null);

  // === DATA FETCHING ===
  const {
    data: existingProduct,
    isLoading: isLoadingProduct,
    error: productError,
  } = useProduct(productSequence || 0);

  // === MUTATIONS ===
  const createMutation = useCrearProducto();
  const updateMutation = useActualizarProducto();
  const { toast } = useToast();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: DefaultValues<ProductFormData> = {
    CKGrupoId: 0,
    CKDescripcion: "",
    CKOrigenId: 0,
    CKUnidadMedidaId: 0,
    CKPrecioPublico: 0,
    CKPrecioVenta1: 0,
    CKPrecioVenta2: 0,
    CKPesoPromedioKg: "",
    CKPorcenMargen: 0,
    CKPorcenMargenTopeDesc: 0,
    CKTopeDescuento: 0,
    CKIva: 0,
    CKExento: true,
  };

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Add this useEffect after the form declaration
  useEffect(() => {
    if (mode === "edit" && existingProduct) {
      form.reset(transformFromApiFormat(existingProduct));
    }
  }, [existingProduct, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "product",
  });
  const { scrollToField } = useFormScroll();

  // Watch fields for special logic
  const exempt = form.watch("CKExento");
  const marginDiscount = form.watch("CKPorcenMargenTopeDesc");
  const discountLimit = form.watch("CKTopeDescuento");

  // Handle exempt logic: when exempt is true, set VAT to 0
  useEffect(() => {
    if (exempt) {
      form.setValue("CKIva", 0, { shouldValidate: false });
    }
  }, [exempt, form]);

  // Handle mutually exclusive fields: when margin discount > 0, set discount limit to 0
  useEffect(() => {
    if (marginDiscount > 0) {
      form.setValue("CKTopeDescuento", 0, { shouldValidate: false });
    }
  }, [marginDiscount, form]);

  // Handle mutually exclusive fields: when discount limit > 0, set margin discount to 0
  useEffect(() => {
    if (discountLimit > 0) {
      form.setValue("CKPorcenMargenTopeDesc", 0, { shouldValidate: false });
    }
  }, [discountLimit, form]);

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setProductSequence(null);
    setIsOpen(true);
    form.reset(defaultValues);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setProductSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setProductSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: ProductFormData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingProduct) throw new Error("No product data loaded");

          await updateMutation.mutateAsync({
            id: existingProduct.CKId,
            data: apiData as ActualizarProductoData,
          });

          toast({
            title: "Product updated successfully",
            description: "The product has been updated successfully",
          });
        } else {
          await createMutation.mutateAsync(apiData as ProductFormData);

          toast({
            title: "Product created successfully",
            description: "The product has been added to the system",
          });
        }

        close();
        options?.onAfterSubmit?.();
      } catch (error) {
        handleErrorWithToast(error);
      }
    },
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    },
  );

  return {
    // Modal Formulario
    isOpen,
    mode,
    openCreate,
    openEdit,
    close,

    // Datos del producto
    product: existingProduct,
    isLoadingProduct,
    productError,

    // Formulario
    form,
    onSubmit,
    isMutating: createMutation.isPending || updateMutation.isPending,
  };
}
