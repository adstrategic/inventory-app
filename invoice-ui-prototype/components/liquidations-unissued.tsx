"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, FileText, Edit3, ArrowLeft, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface DraftLiquidation {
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
}

export function UnissuedLiquidationContent() {
  const [draftLiquidations, setDraftLiquidations] = useState<
    DraftLiquidation[]
  >([]);

  useEffect(() => {
    // Load drafts from localStorage
    const drafts = JSON.parse(
      localStorage.getItem("liquidationDrafts") || "[]"
    );
    setDraftLiquidations(drafts);
  }, []);

  const handleEdit = (liquidation: DraftLiquidation) => {
    // Save draft data to localStorage for editing
    localStorage.setItem("editingLiquidation", JSON.stringify(liquidation));
    window.location.href = `/create-liquidation?edit=${liquidation.id}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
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
                Unissued Liquidations
              </h1>
              <p className="text-gray-600">
                Complete and issue your pending liquidations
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Drafts</p>
                <p className="text-2xl font-bold text-orange-600">
                  {draftLiquidations.length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Estimated Value</p>
                <p className="text-xl font-bold text-blue-600">
                  $
                  {draftLiquidations
                    .reduce((sum, liquidation) => sum + liquidation.total, 0)
                    .toFixed(2)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Most Recent</p>
                <p className="text-lg font-bold text-green-600">
                  {draftLiquidations.length > 0
                    ? formatDate(
                        draftLiquidations[draftLiquidations.length - 1]
                          .createdAt
                      )
                    : "N/A"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Unissued Liquidations Grid */}
        {draftLiquidations.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No drafts saved
            </h3>
            <p className="text-gray-600 mb-4">
              Create a new liquidation and save it as a draft to see it here.
            </p>
            <Link href="/create-liquidation">
              <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Create First Liquidation
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {draftLiquidations.map((liquidation) => (
              <Card
                key={liquidation.id}
                className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col space-y-4">
                    {/* Card header */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg flex items-center justify-center group-hover:from-orange-200 group-hover:to-orange-300 transition-all duration-200">
                        <FileText className="h-6 w-6 text-orange-600" />
                      </div>
                      <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                        Draft
                      </div>
                    </div>

                    {/* Main info */}
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg text-gray-900">
                        {liquidation.clientName || "Unnamed client"}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Liquidation #
                        {liquidation.liquidationNumber || "No number"}
                      </p>
                    </div>

                    {/* Additional info */}
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span>Created</span>
                        </div>
                        <span className="text-gray-600">
                          {formatDate(liquidation.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-gray-500">
                          <span>Total</span>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${liquidation.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Edit Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 w-full border-orange-200 text-orange-700 hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 bg-transparent"
                      onClick={() => handleEdit(liquidation)}
                    >
                      <Edit3 className="h-4 w-4" />
                      Continue Editing
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
