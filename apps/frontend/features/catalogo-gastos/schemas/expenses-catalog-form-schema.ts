import { zodInputStringPipe } from "@/lib/schemas/numberParse";
import { ExpenseCatalog } from "../types/server-types";
import { z } from "zod";

// Expense catalog form validation schema
export const expenseCatalogFormSchema = z.object({
  CGDescripcion: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .max(40, "Description cannot exceed 40 characters"),

  CGPrecioPublico: zodInputStringPipe(
    z
      .number({
        invalid_type_error: "Public price is required",
      })
      .nonnegative("Public price cannot be negative"),
  ),
});

// Infer the type from the schema
export type ExpenseCatalogFormData = z.infer<typeof expenseCatalogFormSchema>;
export type ActualizarExpenseCatalogData = Partial<
  z.infer<typeof expenseCatalogFormSchema>
>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(
  apiData: ExpenseCatalog,
): ExpenseCatalogFormData {
  return {
    CGDescripcion: apiData.CGDescripcion,
    CGPrecioPublico: Number(apiData.CGPrecioPublico),
  };
}
