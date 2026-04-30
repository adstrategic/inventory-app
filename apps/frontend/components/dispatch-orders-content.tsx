"use client";
import Link from "next/link";
import {
  Plus,
  FileText,
  Edit3,
  TrendingUp,
  Clock,
  CheckCircle,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";

interface DispatchData {
  id: string;
  clientName: string;
  contactName: string;
  email: string;
  address: string;
  phone: string;
  invoiceNumber: string;
  invoiceDate: string;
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

export function DispatchOrdersContent() {
  const [draftDispatch, setDraftDispatch] = useState<DispatchData[]>([]);
  const [emittedDispatch, setEmittedDispatch] = useState<DispatchData[]>([]);

  useEffect(() => {
    // Load drafts from localStorage
    const drafts = JSON.parse(localStorage.getItem("draftDispatch") || "[]");
    setDraftDispatch(drafts);

    // Load emitted dispatches from localStorage
    const emitted = JSON.parse(localStorage.getItem("emittedDispatch") || "[]");
    setEmittedDispatch(emitted);
  }, []);

  const handleEditDraft = (dispatch: DispatchData) => {
    // Save draft data to localStorage for editing
    localStorage.setItem("editingDispatch", JSON.stringify(dispatch));
    window.location.href = `/create-dispatch?edit=${dispatch.id}`;
  };

  const handleViewDispatch = (dispatch: DispatchData) => {
    // Here you could implement a detailed view of the emitted dispatch
    alert(`View details for dispatch ${dispatch.id}`);
  };

  // Calculate totals
  const totalBilled = emittedDispatch.reduce(
    (sum, dispatch) => sum + dispatch.total,
    0
  );

  return (
    <div className="flex flex-col min-h-full bg-gradient-to-b from-gray-50 via-slate-100 to-emerald-100">
      <div className="flex flex-1 flex-col p-8 max-w-7xl mx-auto w-full">
        {/* Improved Header */}
        <div className="flex justify-between items-center mb-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
              Dispatch Orders
            </h1>
            <p className="text-lg text-gray-600">
              Manage all your dispatch orders efficiently
            </p>
          </div>
          <Link href="/create-dispatch">
            <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 gap-2 px-6 py-3 text-base font-medium">
              <Plus className="h-5 w-5" />
              New Dispatch Order
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Issued Dispatch Orders
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {emittedDispatch.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-orange-100 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Unissued</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {draftDispatch.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Billed
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    USD${totalBilled.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Issued Dispatch Orders */}
        <div className="mb-12">
          <Link href="/dispatch-emitted" className="block group">
            <div className="flex items-center space-x-3 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                Issued Dispatch Orders
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-blue-200 to-transparent"></div>
              <span className="text-sm text-blue-600 font-medium group-hover:text-blue-700">
                View all →
              </span>
            </div>
          </Link>

          {emittedDispatch.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                There are no issued dispatch orders yet. Create and send your
                first dispatch order.
              </p>
              <Link href="/create-dispatch">
                <Button variant="outline" className="gap-2 bg-transparent">
                  <FileText className="h-4 w-4" />
                  Create First Dispatch Order
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {emittedDispatch.slice(0, 6).map((dispatch) => (
                <Card
                  key={dispatch.id}
                  className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
                  onClick={() => handleViewDispatch(dispatch)}
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-200">
                        <FileText className="h-8 w-8 text-blue-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-gray-900">{dispatch.id}</p>
                        <p className="text-sm text-gray-600">
                          {dispatch.clientName}
                        </p>
                        <p className="text-xs font-semibold text-green-600">
                          USD${dispatch.total.toFixed(2)}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-xs border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 bg-transparent"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDispatch(dispatch);
                          }}
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Unissued Dispatch Orders */}
        <div>
          <Link href="/dispatch-not-emitted" className="block group">
            <div className="flex items-center space-x-3 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors duration-200">
                Unissued Dispatch Orders
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-orange-200 to-transparent"></div>
              <span className="text-sm text-orange-600 font-medium group-hover:text-orange-700">
                View all →
              </span>
            </div>
          </Link>

          {draftDispatch.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                There are no unissued dispatch orders. Create a new dispatch
                order to get started.
              </p>
              <Link href="/create-dispatch">
                <Button variant="outline" className="gap-2 bg-transparent">
                  <FileText className="h-4 w-4" />
                  Create First Dispatch Order
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {draftDispatch.slice(0, 5).map((dispatch) => (
                <Card
                  key={dispatch.id}
                  className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center group-hover:from-orange-200 group-hover:to-orange-300 transition-all duration-200">
                        <FileText className="h-8 w-8 text-orange-600" />
                      </div>
                      <div className="space-y-2">
                        <p className="font-bold text-gray-900">
                          {dispatch.clientName || "Unnamed client"}
                        </p>
                        <p className="text-xs text-gray-500">#{dispatch.id}</p>
                        <p className="text-xs font-semibold text-green-600">
                          USD${dispatch.total.toFixed(2)}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-xs border-orange-200 text-orange-700 hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 bg-transparent"
                          onClick={(e) => {
                            e.preventDefault();
                            handleEditDraft(dispatch);
                          }}
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
