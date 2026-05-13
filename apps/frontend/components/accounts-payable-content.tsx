"use client";

import { CreditCard } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function AccountsPayableContent() {
  return (
    <ComingSoon
      icon={CreditCard}
      title="Coming Soon"
      description="Accounts Payable management is under construction. Track outstanding payments, supplier invoices, and payment schedules here."
    />
  );
}
