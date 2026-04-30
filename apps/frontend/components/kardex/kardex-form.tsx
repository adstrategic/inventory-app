"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { type Kardex, type UpdateKardexSettingsData } from "@/lib/api/kardex";

const updateKardexSchema = z.object({
  KExistenciaMin: z.coerce.number().int().min(0).optional(),
  KExistenciaMax: z.coerce.number().int().min(0).optional(),
  KTiempoReposicion: z.coerce.number().int().min(0).optional(),
  KNroTarjeta: z.string().max(6).optional(),
  KUltimoDetalle: z.string().max(20).optional(),
});

type UpdateKardexFormData = z.infer<typeof updateKardexSchema>;

interface KardexFormProps {
  isDialogOpen: boolean;
  onClose: () => void;
  kardexToEdit: Kardex | null;
  onSubmit: (data: UpdateKardexSettingsData) => void;
  isLoading?: boolean;
}

export function KardexForm({
  isDialogOpen,
  onClose,
  kardexToEdit,
  onSubmit,
  isLoading = false,
}: KardexFormProps) {
  const form = useForm<UpdateKardexFormData>({
    resolver: zodResolver(updateKardexSchema),
    defaultValues: {
      KExistenciaMin: 0,
      KExistenciaMax: 0,
      KTiempoReposicion: 0,
      KNroTarjeta: "",
      KUltimoDetalle: "",
    },
  });

  // Update form when kardexToEdit changes
  useEffect(() => {
    if (kardexToEdit) {
      form.reset({
        KExistenciaMin: kardexToEdit.KExistenciaMin,
        KExistenciaMax: kardexToEdit.KExistenciaMax,
        KTiempoReposicion: kardexToEdit.KTiempoReposicion,
        KNroTarjeta: kardexToEdit.KNroTarjeta,
        KUltimoDetalle: kardexToEdit.KUltimoDetalle,
      });
    } else {
      form.reset({
        KExistenciaMin: 0,
        KExistenciaMax: 0,
        KTiempoReposicion: 0,
        KNroTarjeta: "",
        KUltimoDetalle: "",
      });
    }
  }, [kardexToEdit, form]);

  const handleSubmit = (data: UpdateKardexFormData) => {
    onSubmit(data);
  };

  const isEditing = !!kardexToEdit;

  return (
    <Dialog open={isDialogOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Kardex Settings" : "Create New Kardex"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the kardex settings for this inventory item."
              : "Create a new kardex record for inventory tracking."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="KExistenciaMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Stock</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormDescription>
                      Minimum stock level before reorder
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="KExistenciaMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Stock</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormDescription>
                      Maximum stock level for this item
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="KTiempoReposicion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reorder Time (days)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormDescription>
                    Days needed to replenish stock
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="KNroTarjeta"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Card number" maxLength={6} {...field} />
                  </FormControl>
                  <FormDescription>
                    Physical card number for this item
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="KUltimoDetalle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Detail</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Last detail"
                      maxLength={20}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Last detail or note for this item
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading
                  ? "Saving..."
                  : isEditing
                  ? "Update Settings"
                  : "Create Kardex"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
