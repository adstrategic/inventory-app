"use client";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useSupplierForm } from "../hooks/useSupplierForm";
import { BasicInfoFields } from "./form-fields/BasicInfoFields";
import { ContactFields } from "./form-fields/ContactFields";
import { BusinessTermsFields } from "./form-fields/BusinessTermsFields";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import { FormField } from "@/components/ui/form";
import type { Proveedor } from "@/lib/api/proveedores";
import { UpdateSupplierData, CreateSupplierData } from "./supplier-form-schema";

interface SupplierFormProps {
  mode: "create" | "edit";
  initialData: Proveedor | null;
  onSubmit: (data: CreateSupplierData | UpdateSupplierData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function SupplierForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: SupplierFormProps) {
  const {
    form,
    processFormData,
    handleFormError,
    resetForm,
    scrollToField,
    isDirty,
    isValid,
  } = useSupplierForm({
    initialData,
    mode,
    isLoading,
  });

  const formTitle = mode === "create" ? "Create New Supplier" : "Edit Supplier";
  const submitButtonText =
    mode === "create" ? "Create Supplier" : "Update Supplier";

  // Get root error for display
  const rootError = form.formState.errors.root;

  // Handle form submission with validation and auto-scroll
  const handleSubmit = form.handleSubmit(
    // Success callback - called when validation passes
    async (data) => {
      try {
        const apiData = processFormData(data);
        await onSubmit(apiData);
      } catch (error) {
        // Handle form error (set root error for display)
        handleFormError(error);
        // Don't re-throw - let the error display in the form
      }
    },
    // Error callback - called when validation fails
    (errors) => {
      console.log("Validation failed:", errors);
      // Get first error field
      const firstErrorField = Object.keys(errors)[0];

      // Scroll to first error
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    },
  );

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{formTitle}</h2>
          <p className="text-sm text-muted-foreground">
            {mode === "create"
              ? "Fill in the information below to create a new supplier."
              : "Update the supplier information below."}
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

        {/* Basic Information */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-medium">Basic Information</h3>
            <p className="text-sm text-muted-foreground">
              Essential supplier details and identification.
            </p>
          </div>
          <BasicInfoFields
            mode={mode}
            control={form.control}
            isLoading={isLoading}
          />
        </div>

        <Separator />

        {/* Contact Information */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-medium">Contact Information</h3>
            <p className="text-sm text-muted-foreground">
              Phone numbers and email addresses for communication.
            </p>
          </div>
          <ContactFields control={form.control} isLoading={isLoading} />
        </div>

        <Separator />

        {/* Location */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-medium">Location</h3>
            <p className="text-sm text-muted-foreground">
              Geographic location for shipping and billing.
            </p>
          </div>
          <FormField
            control={form.control}
            name="MPCiudadId"
            render={({ field, fieldState }) => (
              <CiudadSelector
                field={field}
                fieldState={fieldState}
                initialCiudad={initialData?.ciudad || null}
                label="City *"
              />
            )}
          />
        </div>

        <Separator />

        {/* Business Terms */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-medium">Business Terms</h3>
            <p className="text-sm text-muted-foreground">
              Retention settings and supplier number.
            </p>
          </div>
          <BusinessTermsFields
            control={form.control}
            isLoading={isLoading}
            mode={mode}
          />
        </div>

        <Separator />

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (onCancel) {
                onCancel();
              } else {
                resetForm();
              }
            }}
            disabled={isLoading}
          >
            {onCancel ? "Cancel" : "Reset"}
          </Button>

          <Button type="submit" disabled={isLoading} className="min-w-[120px]">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitButtonText}
          </Button>
        </div>

        {/* Form Status Indicator */}
        {mode === "edit" && isDirty && (
          <div className="text-xs text-muted-foreground text-center pt-2">
            * You have unsaved changes
          </div>
        )}
      </form>
    </Form>
  );
}
