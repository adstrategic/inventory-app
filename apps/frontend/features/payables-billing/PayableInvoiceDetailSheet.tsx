"use client";

import React from "react";
import Link from "next/link";
import { PayableInvoiceRow } from "./payablesTypes";
import { X, FileText, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { formatMoney } from "@/features/invoice-dashboard";

interface PayableInvoiceDetailSheetProps {
  invoice: PayableInvoiceRow | null;
  onClose: () => void;
}

export function PayableInvoiceDetailSheet({
  invoice,
  onClose,
}: PayableInvoiceDetailSheetProps) {
  if (!invoice) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-[450px] bg-white border-l border-[#D1EDE0] shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#D1EDE0] bg-[#F8FAFA]">
          <div>
            <h2 className="text-lg font-semibold text-[#0A2E1E] flex items-center gap-2">
              <FileText size={18} className="text-[#1B5E3C]" />
              {invoice.invoice_number}
            </h2>
            <p className="text-[13px] text-gray-500 mt-1">{invoice.supplier}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#EBF5F0] rounded-full transition-colors"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status & Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                Status
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-[13px]">
                {invoice.status === "paid" && (
                  <>
                    <CheckCircle size={14} className="text-[#4CAF80]" />
                    <span className="text-[#4CAF80] uppercase">Paid</span>
                  </>
                )}
                {invoice.status === "pending" && (
                  <>
                    <Clock size={14} className="text-gray-500" />
                    <span className="text-gray-600 uppercase">Pending</span>
                  </>
                )}
                {invoice.status === "overdue" && (
                  <>
                    <AlertCircle size={14} className="text-[#FF4757]" />
                    <span className="text-[#FF4757] uppercase">Overdue</span>
                  </>
                )}
              </div>
            </div>

            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                Payment Method
              </div>
              <div className="font-medium text-[13px] text-[#0A2E1E]">
                {invoice.payment_method || "N/A"}
              </div>
            </div>

            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                Supplier Invoice #
              </div>
              <div className="font-mono text-[12px] text-gray-700">
                {invoice.supplier_invoice_number || "—"}
              </div>
            </div>

            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                PO Type
              </div>
              <div className="font-medium text-[13px] text-[#0A2E1E]">
                {invoice.purchase_order_type === "MAIN"
                  ? "Main"
                  : invoice.purchase_order_type === "SECONDARY"
                    ? "Secondary"
                    : "—"}
              </div>
            </div>

            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                Issue Date
              </div>
              <div className="font-mono text-[12px] text-gray-700">
                {invoice.issue_date}
              </div>
            </div>

            <div className="bg-[#F8FAFA] p-3 rounded-lg border border-[#D1EDE0]">
              <div className="text-[11px] text-gray-500 uppercase font-medium mb-1">
                Due Date
              </div>
              <div
                className={
                  invoice.due_date
                    ? "font-mono text-[12px] text-[#FF4757] font-semibold"
                    : "font-mono text-[12px] text-gray-500"
                }
              >
                {invoice.due_date || "—"}
              </div>
            </div>
          </div>

          {/* Financial Breakdown */}
          <div>
            <h3 className="text-[13px] font-semibold text-[#0A2E1E] mb-3 border-b border-[#D1EDE0] pb-2">
              Financial Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[13px]">
                <span className="font-bold text-[#0A2E1E]">Total</span>
                <span className="font-mono font-bold text-lg text-[#1B5E3C]">
                  {formatMoney(invoice.total)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-dashed border-[#D1EDE0]">
                <span className="font-bold text-[#0A2E1E]">Balance</span>
                <span className="font-mono font-bold text-lg text-[#0A2E1E]">
                  {formatMoney(invoice.balance)}
                </span>
              </div>
            </div>
          </div>

          {/* Covered purchase orders — MAIN invoices can span several POs. */}
          {invoice.purchase_orders.length > 0 && (
            <div>
              <h3 className="text-[13px] font-semibold text-[#0A2E1E] mb-2 border-b border-[#D1EDE0] pb-2">
                Covered Purchase Orders
              </h3>
              <div className="flex flex-wrap gap-2">
                {invoice.purchase_orders.map((po) => (
                  <span
                    key={po}
                    className="bg-[#EBF5F0] text-[#1B5E3C] border border-[#D1EDE0] px-2.5 py-1 rounded-full font-mono text-[12px] font-semibold"
                  >
                    PO {po}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#D1EDE0] bg-[#F8FAFA]">
          <Link
            href={`/accounts-payable/${invoice.secuencia}`}
            className="block w-full bg-[#1B5E3C] text-white py-2 rounded-lg text-[13px] font-semibold text-center hover:bg-[#2C8555] transition-colors shadow-sm"
          >
            View Full Invoice
          </Link>
        </div>
      </div>
    </>
  );
}
