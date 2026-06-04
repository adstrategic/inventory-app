"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MovementForm } from "./MovementForm";
import { Loader2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { MovementFormData } from "../schemas/movement-form-schema";
import type { TipoMovimiento } from "@/features/movement-types";

interface MovementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAfterSubmit?: () => void;
  isMutating: boolean;
  form: UseFormReturn<MovementFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoadingTiposMovimiento?: boolean;
  hasTiposMovimiento?: boolean;
  selectedTipoMovimiento: TipoMovimiento | null;
  onTipoMovimientoSelect: (tipo: TipoMovimiento) => void;
}

export function MovementFormModal({
  isOpen,
  onClose,
  isMutating,
  form,
  onSubmit,
  isLoadingTiposMovimiento = false,
  hasTiposMovimiento = true,
  selectedTipoMovimiento,
  onTipoMovimientoSelect,
}: MovementFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>New Kardex Movement</DialogTitle>
        </DialogHeader>
        {isLoadingTiposMovimiento ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              Loading movement types...
            </p>
          </div>
        ) : !hasTiposMovimiento ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-base text-muted-foreground text-center">
              Create a movement type first
            </p>
          </div>
        ) : (
          <MovementForm
            form={form}
            onSubmit={onSubmit}
            onCancel={onClose}
            isLoading={isMutating}
            selectedTipoMovimiento={selectedTipoMovimiento}
            onTipoMovimientoSelect={onTipoMovimientoSelect}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
