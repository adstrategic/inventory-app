import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import type { FieldErrors } from "react-hook-form";

interface FormErrorAlertProps {
  error: FieldErrors<any>["root"];
}

/**
 * Generic component for displaying form root errors.
 * Single Responsibility: Error alert UI presentation
 */
export function FormErrorAlert({ error }: FormErrorAlertProps) {
  if (!error || !error.message) return null;

  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  );
}
