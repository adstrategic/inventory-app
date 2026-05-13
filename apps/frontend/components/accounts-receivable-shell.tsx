"use client";

import { Wallet } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function AccountsReceivableShell() {
  return (
    <ComingSoon
      icon={Wallet}
      title="Coming Soon"
      description="Accounts Receivable management is under construction. Track outstanding invoices, client payments, and collection statuses here."
    />
  );
}
