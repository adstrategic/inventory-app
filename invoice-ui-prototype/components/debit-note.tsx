"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Plus,
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Eye,
  Edit,
  TrendingUp,
} from "lucide-react";

interface DebitNote {
  id: string;
  debitNoteNumber: string;
  originalInvoice: string;
  clientName: string;
  issueDate: string;
  amount: number;
  tax: number;
  total: number;
  reason: string;
  status: "draft" | "issued" | "applied" | "cancelled";
  approvedBy?: string;
  approvalDate?: string;
  notes: string;
  createdBy: string;
}

const mockDebitNotes: DebitNote[] = [
  {
    id: "1",
    debitNoteNumber: "DN-2024-001",
    originalInvoice: "INV-2024-001",
    clientName: "ABC Corporation",
    issueDate: "2024-01-25",
    amount: 500,
    tax: 50,
    total: 550,
    reason: "Additional charges",
    status: "applied",
    approvedBy: "John Manager",
    approvalDate: "2024-01-25",
    notes: "Extra shipping charges not included in original invoice",
    createdBy: "Jane Smith",
  },
  {
    id: "2",
    debitNoteNumber: "DN-2024-002",
    originalInvoice: "INV-2024-002",
    clientName: "XYZ Industries",
    issueDate: "2024-01-26",
    amount: 300,
    tax: 30,
    total: 330,
    reason: "Interest charges",
    status: "issued",
    approvedBy: "John Manager",
    approvalDate: "2024-01-26",
    notes: "Late payment interest as per contract terms",
    createdBy: "Mike Johnson",
  },
  {
    id: "3",
    debitNoteNumber: "DN-2024-003",
    originalInvoice: "INV-2024-003",
    clientName: "Tech Solutions Ltd",
    issueDate: "2024-01-27",
    amount: 750,
    tax: 75,
    total: 825,
    reason: "Price adjustment",
    status: "draft",
    notes: "Price increase due to material cost changes",
    createdBy: "Sarah Wilson",
  },
];

export function DebitNoteContent() {
  const [debitNotes, setDebitNotes] = useState<DebitNote[]>(mockDebitNotes);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const filteredNotes = debitNotes.filter((note) => {
    const matchesSearch =
      note.debitNoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.originalInvoice.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || note.status === statusFilter;
    const matchesReason =
      reasonFilter === "all" || note.reason === reasonFilter;
    return matchesSearch && matchesStatus && matchesReason;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: "outline",
      issued: "secondary",
      applied: "default",
      cancelled: "destructive",
    } as const;
    return variants[status as keyof typeof variants] || "outline";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "applied":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "issued":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "draft":
        return <FileText className="h-4 w-4 text-gray-500" />;
      case "cancelled":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const totalNotes = debitNotes.length;
  const totalAmount = debitNotes.reduce((sum, note) => sum + note.total, 0);
  const appliedNotes = debitNotes.filter(
    (note) => note.status === "applied"
  ).length;
  const draftNotes = debitNotes.filter(
    (note) => note.status === "draft"
  ).length;

  const uniqueReasons = [...new Set(debitNotes.map((note) => note.reason))];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Debit Notes</h1>
          <p className="text-muted-foreground">
            Manage debit notes and additional charges
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Debit Note
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Debit Note</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="original-invoice">Original Invoice</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select invoice" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INV-2024-001">INV-2024-001</SelectItem>
                      <SelectItem value="INV-2024-002">INV-2024-002</SelectItem>
                      <SelectItem value="INV-2024-003">INV-2024-003</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="client">Client</Label>
                  <Input id="client" placeholder="Client name" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" type="number" placeholder="0.00" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tax">Tax</Label>
                  <Input id="tax" type="number" placeholder="0.00" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="total">Total</Label>
                  <Input id="total" type="number" placeholder="0.00" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reason">Reason</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="additional-charges">
                      Additional Charges
                    </SelectItem>
                    <SelectItem value="interest-charges">
                      Interest Charges
                    </SelectItem>
                    <SelectItem value="price-adjustment">
                      Price Adjustment
                    </SelectItem>
                    <SelectItem value="penalty-fees">Penalty Fees</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional details about the debit note..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={() => setIsCreateDialogOpen(false)}>
                Create Debit Note
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Debit Notes
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalNotes}</div>
            <p className="text-xs text-muted-foreground">All debit notes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total debited</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Applied</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {appliedNotes}
            </div>
            <p className="text-xs text-muted-foreground">Applied to accounts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {draftNotes}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Debit Notes Management */}
      <Card>
        <CardHeader>
          <CardTitle>Debit Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search debit notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="issued">Issued</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={reasonFilter} onValueChange={setReasonFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reasons</SelectItem>
                {uniqueReasons.map((reason) => (
                  <SelectItem key={reason} value={reason}>
                    {reason}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>

          {/* Debit Notes Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Debit Note #</TableHead>
                  <TableHead>Original Invoice</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNotes.map((note) => (
                  <TableRow key={note.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(note.status)}
                        {note.debitNoteNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{note.originalInvoice}</Badge>
                    </TableCell>
                    <TableCell>{note.clientName}</TableCell>
                    <TableCell>{note.issueDate}</TableCell>
                    <TableCell>${note.amount.toLocaleString()}</TableCell>
                    <TableCell className="font-medium">
                      ${note.total.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{note.reason}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(note.status)}>
                        {note.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
