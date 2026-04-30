"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  bankFormSchema,
  type BankFormData,
  type ActualizarBankData,
  transformFromApiFormat,
} from "../schemas/bank-form-schema";
import { useBankActions } from "./useBankActions";
import { useBank } from "./useBanks";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";

interface UseBankManagerOptions {
  onAfterSubmit?: () => void;
}

export function useBankManager(options?: UseBankManagerOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [bankSequence, setBankSequence] = useState<number | null>(null);

  const {
    data: existingBank,
    isLoading: isLoadingBank,
    error: bankError,
  } = useBank(bankSequence ?? 0, mode === "edit" && !!bankSequence);

  const actions = useBankActions();

  const defaultValues: BankFormData = {
    BNombre: "",
  };

  const form = useForm<BankFormData>({
    resolver: zodResolver(bankFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    if (mode === "edit" && existingBank) {
      form.reset(transformFromApiFormat(existingBank));
    }
  }, [existingBank, mode, form]);

  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "bank",
  });
  const { scrollToField } = useFormScroll();

  const openCreate = () => {
    setMode("create");
    setBankSequence(null);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  const openEdit = (secuencia: number) => {
    setMode("edit");
    setBankSequence(secuencia);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setBankSequence(null);
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      try {
        if (mode === "edit") {
          if (!existingBank) throw new Error("No bank data loaded");
          await actions.handleUpdate(
            existingBank.BOrgSecuencia,
            data as ActualizarBankData
          );
        } else {
          await actions.handleCreate(data);
        }
        close();
        options?.onAfterSubmit?.();
      } catch (error) {
        handleErrorWithToast(error);
      }
    },
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) scrollToField(firstErrorField);
    }
  );

  return {
    isOpen,
    mode,
    openCreate,
    openEdit,
    close,
    bank: existingBank,
    isLoadingBank,
    bankError,
    form,
    onSubmit,
    isMutating: actions.isMutating,
  };
}
