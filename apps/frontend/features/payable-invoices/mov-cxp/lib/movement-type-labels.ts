import { MovCXPType } from "@/features/payable-invoices/types/server-types";

/** English labels for accounts-payable movement types. */
export const MOV_CXP_TYPE_LABELS: Record<MovCXPType, string> = {
  [MovCXPType.PAYMENT]: "Payment",
  [MovCXPType.CREDIT_NOTE]: "Credit Note",
  [MovCXPType.DEBIT_NOTE]: "Debit Note",
};
