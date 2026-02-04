import { z } from "zod";

export const bankFormSchema = z.object({
  BNombre: z
    .string()
    .min(1, "Bank name is required")
    .max(100, "Bank name cannot exceed 100 characters")
    .trim(),
});

export type BankFormData = z.infer<typeof bankFormSchema>;

export type ActualizarBankData = Partial<BankFormData>;

export function transformFromApiFormat(bank: {
  BNombre?: string | null;
}): BankFormData {
  return {
    BNombre: bank.BNombre ?? "",
  };
}
