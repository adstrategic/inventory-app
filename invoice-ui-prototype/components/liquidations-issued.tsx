"use client";

import Link from "next/link";
import {
  Plus,
  FileText,
  ArrowLeft,
  Calendar,
  DollarSign,
  Eye,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";

interface LiquidationData {
  id: string;
  clientName: string;
  contactName: string;
  email: string;
  address: string;
  phone: string;
  liquidationNumber: string;
  liquidationDate: string;
  dueDate: string;
  paymentTerms: string;
  comments: string;
  po: string;
  items: any[];
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  status: string;
  emittedAt?: string;
}

export function IssuedLiquidationContent() {
  const [issuedLiquidations, setIssuedLiquidations] = useState<
    LiquidationData[]
  >([]);

  useEffect(() => {
    // Load issued liquidations from localStorage
    const issued = JSON.parse(
      localStorage.getItem("issuedLiquidations") || "[]"
    );
    setIssuedLiquidations(issued);
  }, []);

  const handleViewLiquidation = (liquidation: LiquidationData) => {
    // Generate and show the liquidation in a new window
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Liquidation ${liquidation.liquidationNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
            .liquidation-details { display: flex; justify-content: space-between; margin-bottom: 20px; }
            .client-info { width: 48%; }
            .liquidation-info { width: 48%; text-align: right; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f0f0f0; }
            .totals { text-align: right; margin-top: 20px; }
            .remarks { margin-top: 30px; font-size: 10px; border-top: 1px solid #000; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>CIMA PRODUCE INC.</h1>
            <p>15967 SW 2nd St Pembroke Pines FL, 33027</p>
            <p>admin@cimaproduceinc.com | Phone +1 786 641 3347</p>
            <p>DUMS No 041467388 | PACA No 20240487</p>
          </div>
          
          <div class="liquidation-details">
            <div class="client-info">
              <h3>BILLED TO:</h3>
              <p><strong>NAME:</strong> ${liquidation.clientName}</p>
              <p><strong>ADDRESS:</strong> ${liquidation.address}</p>
              <p><strong>PHONE:</strong> ${liquidation.phone}</p>
              <p><strong>CONTACT:</strong> ${liquidation.contactName}</p>
              <p><strong>EMAIL:</strong> ${liquidation.email}</p>
              <p><strong>PO:</strong> ${liquidation.po}</p>
            </div>
            <div class="liquidation-info">
              <p><strong>INVOICE No:</strong> ${
                liquidation.liquidationNumber
              }</p>
              <p><strong>INVOICE date:</strong> ${
                liquidation.liquidationDate
              }</p>
              <p><strong>INVOICE due date:</strong> ${liquidation.dueDate}</p>
              <p><strong>MESSAGE:</strong> ${liquidation.comments}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>ITEM</th>
                <th>DESCRIPTION</th>
                <th>QTY</th>
                <th>PRICE PER UNIT</th>
                <th>AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              ${liquidation.items
                .map(
                  (item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.description}</td>
                  <td>${item.qty}</td>
                  <td>$${item.pricePerUnit.toFixed(2)}</td>
                  <td>$${item.amount.toFixed(2)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>

          <div class="totals">
            <p><strong>Sub total:</strong> $${liquidation.subtotal.toFixed(
              2
            )}</p>
            <p><strong>Discount:</strong> $${liquidation.discount.toFixed(
              2
            )}</p>
            <p><strong>Liquidation total:</strong> $${liquidation.total.toFixed(
              2
            )}</p>
          </div>

          <div class="remarks">
            <p><strong>REMARKS:</strong> Wire Transfer Instruction - Account Name: CIMA PRODUCE INC Account No 898118377154 ACH: 063100277 WIRE: 026009593 Bank of America</p>
            <p>PACA TERMS APPLY. CIMA PRODUCE INC. Interest at 1.5% per month added to unpaid balance. Interest and attorneys fees necessary to collect any balance due hereunder shall be considered sums owing in connection with this transaction under the PACA trust. The perishable agricultural commodities listed on this liquidation are sold subject to the statutory trust authorized by Section 5 (c) of the Perishable Agricultural Commodities Act, 1930 (7 U.S.C 499e[c]). The seller of these commodities retains a trust claim over these commodities, all inventories of food or other products derived from these commodities, and any receivables or proceeds from the sale of these commodities until full payment is received. All transactions are condition only, no grade contracts and PACA good delivery standards apply, unless a grade is specifically stated. No claims will be honored unless the Buyer notifies Cima Produce Inc. of the claim no later than 24 hours after arrival. All prices are subject to change and availability. All produce is sold FOB Good Delivery</p>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handleDownloadLiquidation = (liquidation: LiquidationData) => {
    handleViewLiquidation(liquidation); // Reuse the view function for download
  };

  // Calculate stats
  const totalBilled = issuedLiquidations.reduce(
    (sum, liquidation) => sum + liquidation.total,
    0
  );
  const pendingLiquidations = Math.floor(issuedLiquidations.length * 0.3); // Simulated
  const paidLiquidations = issuedLiquidations.length - pendingLiquidations;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getRandomStatus = () => {
    const statuses = ["Paid", "Pending", "Overdue"];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700 border-green-200";
      case "Pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Overdue":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-gradient-to-b from-gray-50 via-slate-100 to-emerald-100">
      <div className="flex flex-1 flex-col p-8 max-w-7xl mx-auto w-full">
        {/* Header with back button */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/liquidations-content">
              <Button
                variant="outline"
                className="gap-2 hover:bg-gray-100 transition-colors duration-200 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Issued Liquidations
              </h1>
              <p className="text-gray-600">
                Complete history of sent liquidations
              </p>
            </div>
          </div>
          <Link href="/create-liquidation">
            <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 gap-2">
              <Plus className="h-4 w-4" />
              New Liquidation
            </Button>
          </Link>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Issued</p>
                <p className="text-2xl font-bold text-blue-600">
                  {issuedLiquidations.length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Paid</p>
                <p className="text-2xl font-bold text-green-600">
                  {paidLiquidations}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {pendingLiquidations}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Billed</p>
                <p className="text-xl font-bold text-gray-900">
                  USD${totalBilled.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main content */}
        {issuedLiquidations.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No issued liquidations
            </h3>
            <p className="text-gray-600 mb-6">
              Create and send your first liquidation to start seeing the history
              here.
            </p>
            <Link href="/create-liquidation">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create First Liquidation
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {issuedLiquidations.map((liquidation) => {
              const status = getRandomStatus(); // In a real app, this would come from the database
              return (
                <Card
                  key={liquidation.id}
                  className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col space-y-4">
                      {/* Card header */}
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-200">
                          <FileText className="h-6 w-6 text-blue-600" />
                        </div>
                        <Badge
                          className={`text-xs font-medium border ${getStatusColor(
                            status
                          )}`}
                        >
                          {status}
                        </Badge>
                      </div>

                      {/* Main info */}
                      <div className="space-y-2">
                        <h3 className="font-bold text-lg text-gray-900">
                          {liquidation.liquidationNumber}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {liquidation.clientName}
                        </p>
                      </div>

                      {/* Additional info */}
                      <div className="space-y-2 pt-2 border-t border-gray-100">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-gray-500">
                            <Calendar className="h-3 w-3" />
                            <span>Date</span>
                          </div>
                          <span className="text-gray-600">
                            {formatDate(liquidation.liquidationDate)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-gray-500">
                            <DollarSign className="h-3 w-3" />
                            <span>Amount</span>
                          </div>
                          <span className="font-semibold text-gray-900">
                            USD${liquidation.total.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-1 text-xs border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 bg-transparent"
                          onClick={() => handleViewLiquidation(liquidation)}
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-1 text-xs border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300 transition-all duration-200 bg-transparent"
                          onClick={() => handleDownloadLiquidation(liquidation)}
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
