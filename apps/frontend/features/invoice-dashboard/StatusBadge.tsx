import React from "react";
import type { InvoiceDashboardStatus } from "./types";

const BADGE_CLASSES: Record<InvoiceDashboardStatus, string> = {
  paid: "bg-[#EAF3DE] text-[#1B5E3C] border border-[#4CAF80] px-2 py-0.5 rounded-full text-[11px] font-medium uppercase",
  pending:
    "bg-[#F8FAFA] text-gray-600 border border-[#D1EDE0] px-2 py-0.5 rounded-full text-[11px] font-medium uppercase",
  overdue:
    "bg-[#FF4757] text-white px-2 py-0.5 rounded-full text-[11px] font-bold uppercase",
};

export function StatusBadge({ status }: { status: InvoiceDashboardStatus }) {
  const className = BADGE_CLASSES[status];
  if (!className) return null;
  return <span className={className}>{status}</span>;
}
