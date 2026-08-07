"use client";

import { useState, useEffect } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  expenseCatalogFormSchema,
  type ExpenseCatalogFormData,
  type ActualizarExpenseCatalogData,
  transformFromApiFormat,
} from "../schemas/expenses-catalog-form-schema";
import {
  useExpensesCatalog,
  useCrearExpensesCatalog,
  useActualizarExpensesCatalog,
} from "./useExpensesCatalogs";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { useToast } from "@/hooks/use-toast";

interface UseExpensesCatalogManagerOptions {
  onAfterSubmit?: () => void;
}

export function useExpensesCatalogManager(
  options?: UseExpensesCatalogManagerOptions,
) {
  // === ESTADO UI ===
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [expenseSequence, setExpenseSequence] = useState<number | null>(null);

  // === DATA FETCHING ===
  const {
    data: existingExpense,
    isLoading: isLoadingExpense,
    error: expenseError,
  } = useExpensesCatalog(expenseSequence || 0);

  // === MUTATIONS ===
  const createMutation = useCrearExpensesCatalog();
  const updateMutation = useActualizarExpensesCatalog();
  const { toast } = useToast();

  // === CONFIGURACIÓN DEL FORMULARIO ===
  const defaultValues: DefaultValues<ExpenseCatalogFormData> = {
    CGDescripcion: "",
    CGPrecioPublico: "",
  };

  const form = useForm<ExpenseCatalogFormData>({
    resolver: zodResolver(expenseCatalogFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Cargar datos existentes en modo edición
  useEffect(() => {
    if (mode === "edit" && existingExpense) {
      form.reset(transformFromApiFormat(existingExpense));
    }
  }, [existingExpense, mode, form]);

  // Hooks de utilidad para el formulario
  const { getDirtyValues } = useDirtyFields(form);
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "expense",
  });
  const { scrollToField } = useFormScroll();

  // === HANDLERS ===

  // Abrir modal en modo Crear
  const openCreate = () => {
    setMode("create");
    setExpenseSequence(null);
    setIsOpen(true);
    form.reset(defaultValues);
  };

  // Abrir modal en modo Editar
  const openEdit = (sequence: number) => {
    setMode("edit");
    setExpenseSequence(sequence);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setExpenseSequence(null);
  };

  // Envío del formulario
  const processFormData = (data: ExpenseCatalogFormData) => {
    // En modo edición, solo enviamos campos modificados
    return mode === "edit" ? getDirtyValues(data) : data;
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        const apiData = processFormData(data);

        if (mode === "edit") {
          if (!existingExpense) throw new Error("No expense data loaded");

          await updateMutation.mutateAsync({
            id: existingExpense.CGId,
            data: apiData as ActualizarExpenseCatalogData,
          });

          toast({
            title: "Expense updated successfully",
            description: "The expense has been updated successfully",
          });
        } else {
          await createMutation.mutateAsync(apiData as ExpenseCatalogFormData);

          toast({
            title: "Expense created successfully",
            description: "The expense has been added to the catalog",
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

    // Datos del gasto
    expense: existingExpense,
    isLoadingExpense,
    expenseError,

    // Formulario
    form,
    onSubmit,
    isMutating: createMutation.isPending || updateMutation.isPending,
  };
}
