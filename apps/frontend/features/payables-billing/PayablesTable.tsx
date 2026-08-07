"use client";

import React from "react";
import Link from "next/link";
import { PayableInvoiceRow } from "./payablesTypes";
import { Eye, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getDaysFromDueDate } from "@/lib/utils";
import { MonoMoney, StatusBadge } from "@/features/invoice-dashboard";

interface PayablesTableProps {
  invoices: PayableInvoiceRow[];
  onViewInvoice: (inv: PayableInvoiceRow) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function PayablesTable({
  invoices,
  onViewInvoice,
  page,
  totalPages,
  totalItems,
  onPageChange,
}: PayablesTableProps) {
  const itemsPerPage = 10;
  const paginatedData = invoices;

  // Subtotals
  const subTotal = paginatedData.reduce((acc, curr) => acc + curr.total, 0);
  const subBalance = paginatedData.reduce((acc, curr) => acc + curr.balance, 0);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white border border-[#D1EDE0] rounded-b-xl shadow-sm transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[1150px]">
          <thead className="sticky top-0 z-10 bg-[#F8FAFA] shadow-[0_1px_0_#D1EDE0]">
            <tr>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Invoice #
              </th>
              <th className="py-3 px-4 font-semibold text-gray-500 text-[11px] uppercase tracking-wider">
                Supplier Inv. #
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Supplier
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Issue Date
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Due Date
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-center">
                Due
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Total
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Balance
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-center">
                Status
              </th>
              <th className="py-3 px-4 font-semibold text-gray-500 text-[11px] uppercase tracking-wider">
                Payment Method
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((inv) => {
              const isOverdue = inv.status === "overdue";
              const { days: daysFromDue } = getDaysFromDueDate(inv.due_date);
              return (
                <tr
                  key={inv.id}
                  className={cn(
                    "border-b border-[#D1EDE0] hover:bg-[#F0FBF5] transition-colors group",
                    isOverdue && "bg-[#FFF5F5] border-l-[2px] border-l-[#FF4757]",
                  )}
                >
                  <td
                    className="py-3 px-4 font-mono text-[12px] text-[#1B5E3C] font-semibold cursor-pointer hover:underline"
                    onClick={() => onViewInvoice(inv)}
                  >
                    {inv.invoice_number}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] text-gray-600">
                    {inv.supplier_invoice_number || "—"}
                  </td>
                  <td className="py-3 px-4 text-[13px] text-gray-700 font-medium">
                    {inv.supplier}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] text-gray-600">
                    {inv.issue_date}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] text-gray-600">
                    {inv.due_date || "—"}
                  </td>
                  <td className="py-3 px-4 text-center text-[12px]">
                    {inv.status === "paid" ? (
                      "Paid"
                    ) : daysFromDue === null ? (
                      "—"
                    ) : daysFromDue < 0 ? (
                      <span className="text-blue-600">
                        (-{Math.abs(daysFromDue)})
                      </span>
                    ) : (
                      <span className="text-red-600">({daysFromDue})</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right text-[#1B5E3C] text-[12px] font-bold">
                    <MonoMoney value={inv.total} />
                  </td>
                  <td
                    className={cn(
                      "py-3 px-4 text-right text-[12px] font-medium",
                      inv.balance > 0 ? "text-[#0A2E1E]" : "text-gray-500",
                    )}
                  >
                    <MonoMoney value={inv.balance} />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3 px-4 text-[12px] text-gray-600">
                    {inv.payment_method || "—"}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-3">
                      <Eye
                        size={16}
                        className="text-gray-400 cursor-pointer hover:text-[#1B5E3C] transition-colors"
                        onClick={() => onViewInvoice(inv)}
                      />
                      <Link
                        href={`/accounts-payable/${inv.secuencia}`}
                        aria-label={`Open ${inv.invoice_number}`}
                      >
                        <ExternalLink
                          size={16}
                          className="text-gray-400 cursor-pointer hover:text-[#1B5E3C] transition-colors"
                        />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Visible Subtotals Row */}
            {paginatedData.length > 0 && (
              <tr className="bg-[#EAF3DE] border-t border-[#D1EDE0]">
                <td
                  colSpan={6}
                  className="py-3 px-4 font-semibold text-[#0A2E1E] text-right"
                >
                  Subtotal (Visible Rows):
                </td>
                <td className="py-3 px-4 text-right text-[#1B5E3C] text-[13px] font-bold">
                  <MonoMoney value={subTotal} />
                </td>
                <td className="py-3 px-4 text-right text-[#0A2E1E] text-[12px] font-bold">
                  <MonoMoney value={subBalance} />
                </td>
                <td colSpan={3}></td>
              </tr>
            )}

            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={11}
                  className="py-8 text-center text-sm text-gray-400"
                >
                  No payable invoices matched your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-[#D1EDE0] bg-white">
          <div className="text-xs font-medium text-gray-500">
            Showing{" "}
            <span className="text-[#0A2E1E] font-bold">
              {(page - 1) * itemsPerPage + 1}
            </span>{" "}
            -{" "}
            <span className="text-[#0A2E1E] font-bold">
              {Math.min(page * itemsPerPage, totalItems)}
            </span>{" "}
            of {totalItems} invoices
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="border-[#D1EDE0] text-[#0A2E1E]"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="border-[#D1EDE0] text-[#0A2E1E]"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
