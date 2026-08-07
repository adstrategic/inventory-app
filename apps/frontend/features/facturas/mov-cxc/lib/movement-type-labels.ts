import { MovCXCType } from "@/features/facturas/types/server-types";

/** English labels for accounts-receivable movement types. */
export const MOV_CXC_TYPE_LABELS: Record<MovCXCType, string> = {
  [MovCXCType.PAYMENT]: "Payment",
  [MovCXCType.DEBIT_NOTE]: "Debit Note",
  [MovCXCType.CREDIT_NOTE]: "Credit Note",
  [MovCXCType.CREDIT_NOTE_WITH_RETURN]: "Credit Note with Return",
};
