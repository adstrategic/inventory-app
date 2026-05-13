"use client";

import { Bell } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function InvoiceAlertsContent() {
  return (
    <ComingSoon
      icon={Bell}
      title="Coming Soon"
      description="Invoice alerts and payment notifications are under construction. You'll be able to monitor overdue invoices and due-date reminders here."
    />
  );
}
