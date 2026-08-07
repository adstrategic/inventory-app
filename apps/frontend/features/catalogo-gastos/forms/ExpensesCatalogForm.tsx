"use client";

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
import { Loader2, AlertCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { UseFormReturn } from "react-hook-form";
import type { ExpenseCatalogFormData } from "../schemas/expenses-catalog-form-schema";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface ExpensesCatalogFormProps {
  form: UseFormReturn<ExpenseCatalogFormData>;
  mode: "create" | "edit";
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function ExpensesCatalogForm({
  form,
  mode,
  onSubmit,
  onCancel,
  isLoading = false,
}: ExpensesCatalogFormProps) {
  const formTitle = mode === "create" ? "Create New Expense" : "Edit Expense";
  const submitButtonText =
    mode === "create" ? "Create Expense" : "Update Expense";

  // Get root error for display
  const rootError = form.formState.errors.root;
  const isDirty = form.formState.isDirty;

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{formTitle}</h2>
          <p className="text-sm text-muted-foreground">
            {mode === "create"
              ? "Fill in the information below to add a new expense to the catalog."
              : "Update the expense information below."}
          </p>
        </div>

        <Separator />

        {/* Root Error */}
        {rootError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{rootError.message}</AlertDescription>
          </Alert>
        )}

        {/* Fields */}
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="CGDescripcion"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={40}
                    placeholder="e.g. Freight, customs, packaging..."
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="CGPrecioPublico"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Public price *</FormLabel>
                <FormControl>
                  <NumericFormat
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.value);
                    }}
                    placeholder="0,00"
                    disabled={isLoading}
                    thousandSeparator="."
                    decimalSeparator=","
                    decimalScale={2}
                    customInput={Input}
                    {...numericFormatSelectAllIfZero(field.value)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />

        {/* Form Actions */}
        <div className="flex items-center gap-2">
          {mode === "edit" && isDirty && (
            <div className="text-sm text-muted-foreground text-center pt-2 w-full">
              * You have unsaved changes
            </div>
          )}
          <div className="w-full flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (onCancel) {
                  onCancel();
                } else {
                  form.reset();
                }
              }}
              disabled={isLoading}
            >
              {onCancel ? "Cancel" : "Reset"}
            </Button>

            <Button
              type="submit"
              disabled={isLoading}
              className="min-w-[120px]"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitButtonText}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
