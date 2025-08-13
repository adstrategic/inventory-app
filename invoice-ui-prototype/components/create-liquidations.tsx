"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  Check,
  X,
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  Download,
  Eye,
} from "lucide-react";
import Link from "next/link";

interface LiquidationItem {
  id: string;
  producto: string;
  quantity: number;
  price: number;
  total: number;
}

interface LiquidationData {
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
}

const productos = [
  "Limon Tahiti 110",
  "Limon Tahiti 150",
  "Limon Tahiti 175",
  "Limon Tahiti 200",
  "Limon Tahiti 230",
  "Platanos",
  "Mandarins",
  "Oranges",
  "Onions",
  "Carrots",
];

export function CreateLiquidationContent() {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [items, setItems] = useState<LiquidationItem[]>([
    { id: "1", producto: "", quantity: 1, price: 0, total: 0 },
  ]);

  const [liquidationData, setLiquidationData] = useState<LiquidationData>({
    clientName: "",
    contactName: "",
    email: "",
    address: "",
    phone: "",
    liquidationNumber: "",
    liquidationDate: "",
    dueDate: "",
    paymentTerms: "",
    comments: "",
  });

  const addItem = () => {
    const newItem: LiquidationItem = {
      id: Date.now().toString(),
      producto: "",
      quantity: 1,
      price: 0,
      total: 0,
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (
    id: string,
    field: keyof LiquidationItem,
    value: string | number
  ) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          if (field === "quantity" || field === "price") {
            updatedItem.total = updatedItem.quantity * updatedItem.price;
          }
          return updatedItem;
        }
        return item;
      })
    );
  };

  const updateLiquidationData = (
    field: keyof LiquidationData,
    value: string
  ) => {
    setLiquidationData((prev) => ({ ...prev, [field]: value }));
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const discount = 0;
  const total = subtotal - discount;

  const handleSaveAndSend = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmSend = () => {
    const sentLiquidation = {
      id: Date.now().toString(),
      ...liquidationData,
      items,
      subtotal,
      discount,
      total,
      createdAt: new Date().toISOString(),
      status: "emitted",
      emittedAt: new Date().toISOString(),
    };

    // Save to emitted liquidations
    const existingEmitted = JSON.parse(
      localStorage.getItem("emittedLiquidations") || "[]"
    );
    existingEmitted.push(sentLiquidation);
    localStorage.setItem(
      "emittedLiquidations",
      JSON.stringify(existingEmitted)
    );

    console.log("Liquidation saved and sent");
    setShowConfirmDialog(false);
    alert("Liquidation saved and sent successfully");

    // Redirect to liquidation page
    window.location.href = "/liquidation";
  };

  const handleSaveAsDraft = () => {
    const draftLiquidation = {
      id: Date.now().toString(),
      ...liquidationData,
      items,
      subtotal,
      discount,
      total,
      createdAt: new Date().toISOString(),
      status: "draft",
    };

    // Save to localStorage
    const existingDrafts = JSON.parse(
      localStorage.getItem("liquidationDrafts") || "[]"
    );
    existingDrafts.push(draftLiquidation);
    localStorage.setItem("liquidationDrafts", JSON.stringify(existingDrafts));

    alert("Liquidation saved as draft");
  };

  const handleDownloadPDF = () => {
    // Create the HTML content for the liquidation
    const liquidationHTML = downloadPDF();

    // Create a temporary element to print
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write("", "_blank");
      printWindow.document.close();
      printWindow.print();
    }
  };

  const downloadPDF = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Liquidation ${liquidationData.liquidationNumber}</title>
          <style>
            * {
              box-sizing: border-box;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 40px;
              padding: 0;
              font-size: 12px;
              color: #000;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
              font-size: 14px;
              font-weight: bold;
            }
            .header h1 {
              margin: 0;
              font-size: 22px;
            }
            .info-line {
              margin: 2px 0;
            }
            hr {
              border: none;
              border-top: 1px solid black;
              margin: 20px 0;
            }
            .liquidation-details {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
            }
            .section-title {
              font-weight: bold;
              margin-bottom: 6px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              font-size: 12px;
            }
            table, th, td {
              border: 1px solid black;
            }
            th, td {
              padding: 6px;
              text-align: left;
            }
            .totals {
              text-align: right;
              margin-top: 10px;
              font-size: 12px;
            }
            .remarks {
              margin-top: 30px;
              font-size: 10px;
              text-align: justify;
              border-top: 1px solid black;
              padding-top: 10px;
            }
          </style>
        </head>
        <body>
       <!-- Marca de agua -->
<div style="
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: -1;
  pointer-events: none;
">
  <img src="http://localhost:3000/invmaraca.png" style="width: 700px;" />
</div>



          <!-- Encabezado con logo y texto alineado -->
<div class="header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; z-index: 1;">
  <img src="/logocimaognbg.png" style="height: 180px;" />
  <div style="text-align: right; margin-left: 20px; font-size: 12px;">
    <h1 style="margin: 0; font-size: 22px; color:#0a8111;">CIMA PRODUCE INC.</h1>
    <div class="info-line">15967 SW 2nd St Pembroke Pines FL, 33027</div>
    <div class="info-line">admin@cimaproduceinc.com | Phone +1 786 641 3347</div>
    <div class="info-line">DUMS No 041467388 | PACA No 20240487</div>
  </div>
</div>
          
          <hr />
  
          <div class="liquidation-details">
            <div>
              <div class="section-title">BILLED TO:</div>
              <div><strong>NAME:</strong> ${liquidationData.clientName}</div>
              <div><strong>ADDRESS:</strong> ${liquidationData.address}</div>
              <div><strong>PHONE:</strong> ${liquidationData.phone}</div>
              <div><strong>CONTACT:</strong> ${
                liquidationData.contactName
              }</div>
              <div><strong>EMAIL:</strong> ${liquidationData.email}</div>
            </div>
            <div style="text-align: right;">
              <div><strong>INVOICE No:</strong> ${
                liquidationData.liquidationNumber
              }</div>
              <div><strong>INVOICE date:</strong> ${
                liquidationData.liquidationDate
              }</div>
              <div><strong>INVOICE due date:</strong> ${
                liquidationData.dueDate
              }</div>
              <div><strong>MESSAGE:</strong> ${liquidationData.comments}</div>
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
              ${items
                .map(
                  (item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.producto}</td>
                  <td>${item.quantity}</td>
                  <td>$${item.price.toFixed(2)}</td>
                  <td>$${item.total.toFixed(2)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
  
          <div class="totals">
            <p><strong>Sub total:</strong> $${subtotal.toFixed(2)}</p>
            <p><strong>Discount:</strong> $${discount.toFixed(2)}</p>
            <p><strong>Liquidation total:</strong> $${total.toFixed(2)}</p>
          </div>
  
          <div class="remarks">
            <p><strong>REMARKS:</strong> Wire Transfer Instruction - Account Name: CIMA PRODUCE INC Account No 898118377154 ACH: 063100277 WIRE: 026009593 Bank of America</p>
            <p>PACA TERMS APPLY. CIMA PRODUCE INC. Interest at 1.5% per month added to unpaid balance. Interest and attorneys fees necessary to collect any balance due hereunder shall be considered sums owing in connection with this transaction under the PACA trust. The perishable agricultural commodities listed on this liquidation are sold subject to the statutory trust authorized by Section 5 (c) of the Perishable Agricultural Commodities Act, 1930 (7 U.S.C 499e[c]). The seller of these commodities retains a trust claim over these commodities, all inventories of food or other products derived from these commodities, and any receivables or proceeds from the sale of these commodities until full payment is received. All transactions are condition only, no grade contracts and PACA good delivery standards apply, unless a grade is specifically stated. No claims will be honored unless the Buyer notifies Cima Produce Inc. of the claim no later than 24 hours after arrival. All prices are subject to change and availability. All produce is sold FOB Good Delivery</p>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handlePreview = () => {
    setShowPreviewDialog(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-slate-100 to-emerald-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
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
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Liquidation
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Client Information */}
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="client-name">Client Name</Label>
                <Input
                  id="client-name"
                  value={liquidationData.clientName}
                  onChange={(e) =>
                    updateLiquidationData("clientName", e.target.value)
                  }
                  placeholder=""
                />
              </div>
              <div>
                <Label htmlFor="contact-name">Contact Name</Label>
                <Input
                  id="contact-name"
                  value={liquidationData.contactName}
                  onChange={(e) =>
                    updateLiquidationData("contactName", e.target.value)
                  }
                  placeholder=""
                />
              </div>
              <div>
                <Label htmlFor="client-email">Email</Label>
                <Input
                  id="client-email"
                  type="email"
                  value={liquidationData.email}
                  onChange={(e) =>
                    updateLiquidationData("email", e.target.value)
                  }
                  placeholder=""
                />
              </div>
              <div>
                <Label htmlFor="client-address">Address</Label>
                <Textarea
                  id="client-address"
                  value={liquidationData.address}
                  onChange={(e) =>
                    updateLiquidationData("address", e.target.value)
                  }
                  placeholder=""
                />
              </div>
              <div>
                <Label htmlFor="client-phone">Phone</Label>
                <Input
                  id="client-phone"
                  value={liquidationData.phone}
                  onChange={(e) =>
                    updateLiquidationData("phone", e.target.value)
                  }
                  placeholder=""
                />
              </div>
            </CardContent>
          </Card>

          {/* Liquidation Details */}
          <Card>
            <CardHeader>
              <CardTitle>Liquidation Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="liquidation-number">
                  Liquidation Number = D.O.N
                </Label>
                <Input
                  id="liquidation-number"
                  value={liquidationData.liquidationNumber}
                  onChange={(e) =>
                    updateLiquidationData("liquidationNumber", e.target.value)
                  }
                  placeholder=""
                />
              </div>

              <div>
                <Label htmlFor="liquidation-date">Issue Date</Label>
                <Input
                  id="liquidation-date"
                  type="date"
                  value={liquidationData.liquidationDate}
                  onChange={(e) =>
                    updateLiquidationData("liquidationDate", e.target.value)
                  }
                />
              </div>
              <div>
                <Label htmlFor="due-date">Due Date</Label>
                <Input
                  id="due-date"
                  type="date"
                  value={liquidationData.dueDate}
                  onChange={(e) =>
                    updateLiquidationData("dueDate", e.target.value)
                  }
                />
              </div>
              <div>
                <Label htmlFor="payment-terms">Payment Terms</Label>
                <Select
                  value={liquidationData.paymentTerms}
                  onValueChange={(value) =>
                    updateLiquidationData("paymentTerms", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment terms" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="15-days">15 days</SelectItem>
                    <SelectItem value="30-days">30 days</SelectItem>
                    <SelectItem value="60-days">60 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Liquidation Items */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Liquidation Items</CardTitle>
              <Button onClick={addItem} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-4 items-end"
                >
                  <div className="col-span-5">
                    <Label htmlFor={`producto-${item.id}`}>Product</Label>
                    <Select
                      value={item.producto}
                      onValueChange={(value) =>
                        updateItem(item.id, "producto", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a product" />
                      </SelectTrigger>
                      <SelectContent>
                        {productos.map((producto) => (
                          <SelectItem key={producto} value={producto}>
                            {producto}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor={`quantity-${item.id}`}>Quantity</Label>
                    <Input
                      id={`quantity-${item.id}`}
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(
                          item.id,
                          "quantity",
                          Number.parseInt(e.target.value) || 0
                        )
                      }
                      min="1"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor={`price-${item.id}`}>Unit Price</Label>
                    <Input
                      id={`price-${item.id}`}
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        updateItem(
                          item.id,
                          "price",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>Total</Label>
                    <div className="h-10 px-3 py-2 border rounded-md bg-gray-50 flex items-center">
                      ${item.total.toFixed(2)}
                    </div>
                  </div>
                  <div className="col-span-1">
                    {items.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Liquidation Comments */}
        <Card>
          <CardHeader>
            <CardTitle>Liquidation Comments</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="liquidation-comments">Comments</Label>
              <Textarea
                id="liquidation-comments"
                value={liquidationData.comments}
                onChange={(e) =>
                  updateLiquidationData("comments", e.target.value)
                }
                placeholder="Bank transfer instructions, special terms, etc."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Totals */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2 max-w-sm ml-auto">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>${discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Liquidation Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-end gap-4">
          <Button
            variant="outline"
            onClick={handlePreview}
            className="gap-2 bg-white hover:bg-gray-300 border-gray-300 text-gray-700"
          >
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button
            variant="outline"
            onClick={handleDownloadPDF}
            className="gap-2 bg-white hover:bg-gray-300 border-gray-300 text-gray-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button
            variant="outline"
            onClick={handleSaveAsDraft}
            className="gap-2 bg-white hover:bg-gray-300 border-gray-300 text-gray-700"
          >
            <Save className="h-4 w-4" />
            Save as Draft
          </Button>
          <Button
            onClick={handleSaveAndSend}
            className="bg-green-600 hover:bg-green-700"
          >
            Save and Send
          </Button>
        </div>

        {/* Confirmation Dialog for Sending */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Confirm Send
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to save and send this liquidation?
                <br />
                <span className="text-sm text-gray-500 mt-2 block">
                  Please verify that all data is correct before continuing.
                </span>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowConfirmDialog(false)}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleConfirmSend}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="h-4 w-4 mr-2" />
                Send
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Preview Dialog */}
        <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-blue-500" />
                Liquidation Preview
              </DialogTitle>
            </DialogHeader>
            <div
              className="bg-white p-8 border rounded-lg"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              {/* Liquidation Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">CIMA PRODUCE INC</h2>
                  <div className="text-sm space-y-1">
                    <p>15967 sw 2nd St</p>
                    <p>Pembroke Pines Fl, 33027</p>
                    <p>admin@cimaproduceinc.com</p>
                    <p>Phone +1 786 6413347</p>
                    <p>DUMS No 041467388</p>
                    <p>PACA No 20240487</p>
                  </div>
                </div>
                <div className="border border-black">
                  <table className="text-sm">
                    <tbody>
                      <tr>
                        <td className="border-b border-r border-black px-3 py-2 font-semibold bg-gray-100">
                          INVOICE No
                        </td>
                        <td className="border-b border-black px-3 py-2">
                          {liquidationData.liquidationNumber || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td className="border-b border-r border-black px-3 py-2 font-semibold bg-gray-100">
                          INVOICE DATE
                        </td>
                        <td className="border-b border-black px-3 py-2">
                          {liquidationData.liquidationDate || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td className="border-r border-black px-3 py-2 font-semibold bg-gray-100">
                          DUE DATE
                        </td>
                        <td className="px-3 py-2">
                          {liquidationData.dueDate || "N/A"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Client Information */}
              <div className="bg-green-50 p-4 mb-6 border">
                <h3 className="font-semibold mb-3">BILLED TO</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p>
                      <strong>NAME:</strong>{" "}
                      {liquidationData.clientName || "N/A"}
                    </p>
                    <p>
                      <strong>ADDRESS:</strong>{" "}
                      {liquidationData.address || "N/A"}
                    </p>
                    <p>
                      <strong>PHONE:</strong> {liquidationData.phone || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p>
                      <strong>EMAIL:</strong> {liquidationData.email || "N/A"}
                    </p>
                    <p>
                      <strong>CONTACT:</strong>{" "}
                      {liquidationData.contactName || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="mb-6">
                <table className="w-full border-collapse border border-black text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-black p-2 text-left">
                        ITEM
                      </th>
                      <th className="border border-black p-2 text-left">
                        DESCRIPTION
                      </th>
                      <th className="border border-black p-2 text-center">
                        QTY
                      </th>
                      <th className="border border-black p-2 text-right">
                        PRICE PER UNIT
                      </th>
                      <th className="border border-black p-2 text-right">
                        AMOUNT
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id}>
                        <td className="border border-black p-2 text-center">
                          {index + 1}
                        </td>
                        <td className="border border-black p-2">
                          {item.producto || "N/A"}
                        </td>
                        <td className="border border-black p-2 text-center">
                          {item.quantity}
                        </td>
                        <td className="border border-black p-2 text-right">
                          ${item.price.toFixed(2)}
                        </td>
                        <td className="border border-black p-2 text-right">
                          ${item.total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                    {/* Empty rows to fill the table */}
                    {Array.from({ length: Math.max(0, 8 - items.length) }).map(
                      (_, index) => (
                        <tr key={`empty-${index}`}>
                          <td className="border border-black p-2">&nbsp;</td>
                          <td className="border border-black p-2">&nbsp;</td>
                          <td className="border border-black p-2">&nbsp;</td>
                          <td className="border border-black p-2">&nbsp;</td>
                          <td className="border border-black p-2">&nbsp;</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end mb-6">
                <div className="text-right space-y-2">
                  <div className="flex justify-between w-64">
                    <span className="font-semibold">SUB TOTAL</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between w-64">
                    <span className="font-semibold">DISCOUNT</span>
                    <span>${discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between w-64 border-t pt-2 text-lg font-bold">
                    <span>INVOICE TOTAL</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Remarks */}
              <div className="bg-gray-50 p-4 text-xs leading-relaxed">
                <p className="font-semibold mb-2">REMARKS:</p>
                <p className="mb-2">
                  Wire Transfer Instruction - Account Name: CIMA PRODUCE INC
                  Account No 898118377154 ACH: 063100277 WIRE: 026009593 Bank of
                  America
                </p>
                {liquidationData.comments && (
                  <p className="mb-2 font-semibold">
                    {liquidationData.comments}
                  </p>
                )}
                <p>
                  PACA TERMS APPLY. CIMA PRODUCE INC. Interest at 1.5% per month
                  added to unpaid balance. Interest and attorneys fees necessary
                  to collect any balance due hereunder shall be considered sums
                  owing in connection with this transaction under the PACA
                  trust. The perishable agricultural commodities listed on this
                  liquidation are sold subject to the statutory trust authorized
                  by Section 5 (c) of the Perishable Agricultural Commodities
                  Act, 1930 (7 U.S.C 499e[c]). The seller of these commodities
                  retains a trust claim over these commodities, all inventories
                  of food or other products derived from these commodities, and
                  any receivables or proceeds from the sale of these commodities
                  until full payment is received. All transactions are condition
                  only, no grade contracts and PACA good delivery standards
                  apply, unless a grade is specifically stated. No claims will
                  be honored unless the Buyer notifies Cima Produce Inc. of the
                  claim no later than 24 hours after arrival. All prices are
                  subject to change and availability. All produce is sold FOB
                  Good Delivery.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowPreviewDialog(false)}
              >
                Close
              </Button>
              <Button onClick={handleDownloadPDF} className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
