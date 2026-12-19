"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {
  Eye,
  MoreHorizontal,
  Edit,
  Trash2,
  Send,
  Truck,
  RotateCcw,
  FileText,
  XCircle,
  Download,
  RefreshCw,
  Upload,
} from "lucide-react";
import dispatchOrderApi, {
  dispatchOrderUtils,
} from "../services/dispatch-order-api";
import { TablePagination } from "@/components/shared/TablePagination";
import { DispatchOrder } from "../types/server-types";
import { DispatchOrderDialog } from "./DispatchOrderDialog";
import { DispatchOrderSignedDocumentDialog } from "./DispatchOrderSignedDocumentDialog";
import {
  SignedDocumentMissingBadge,
  isSignedDocumentMissing,
} from "./SignedDocumentReminder";
import { DispatchOrderReturnDialog } from "./DispatchOrderReturnDialog";
import { DispatchOrderToInvoiceModal } from "./DispatchOrderToInvoiceModal";
import { DispatchOrderAnnulModal } from "./DispatchOrderAnnulModal";
import { useState } from "react";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { useDispatchOrderToInvoice } from "../hooks/useDispatchOrderToInvoice";
import { useDispatchOrderAnnulment } from "../hooks/useDispatchOrderAnnulment";
import { useRegenerateEmittedDispatchPdf } from "../hooks/useDispatchOrders";
import { EmailRecipientsDialog } from "@/components/shared/email-recipients-dialog";
import {
  REEMIT_SKIP_EMAIL_HINT,
  REEMIT_SKIP_EMAIL_LABEL,
  reemitToastDescription,
} from "../utils/reemit-email";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/use-toast";

interface DispatchOrdersTableProps {
  dispatchOrders: DispatchOrder[];
  isLoading: boolean;
  onDelete?: ({
    sequence,
    number,
  }: {
    sequence: number;
    number: number;
  }) => void;
  onDispatch?: () => void;
  /** TODO(test): remove — dev-only PDF download without emit/dispatch */
  showTestPdfDownload?: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const DispatchOrdersTable = ({
  dispatchOrders,
  isLoading,
  onDelete,
  onDispatch,
  showTestPdfDownload = false,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: DispatchOrdersTableProps) => {
  const [dispatchDialogOpen, setDispatchDialogOpen] = useState(false);
  const [pdfTestDownloadingSecuencia, setPdfTestDownloadingSecuencia] =
    useState<number | null>(null);
  const [selectedDispatchOrderSequence, setSelectedDispatchOrderSequence] =
    useState<number | null>(null);
  const [signedDocumentSequence, setSignedDocumentSequence] = useState<
    number | null
  >(null);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [selectedDispatchOrderForReturn, setSelectedDispatchOrderForReturn] =
    useState<DispatchOrder | null>(null);
  const [regeneratingPdfSecuencia, setRegeneratingPdfSecuencia] = useState<
    number | null
  >(null);
  const [reemitOrder, setReemitOrder] = useState<DispatchOrder | null>(null);

  const invoiceConversion = useDispatchOrderToInvoice();
  const annulment = useDispatchOrderAnnulment();
  const regenerateEmittedPdf = useRegenerateEmittedDispatchPdf();
  const { toast } = useToast();
  const { hasAnyRole } = useRole();
  const canViewPrices = hasAnyRole(["admin"]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex items-center space-x-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (dispatchOrders.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No dispatch orders found
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dispatch Order Number</TableHead>
              <TableHead>Purchase Order</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Vendor</TableHead>
              {canViewPrices && <TableHead>Total Amount</TableHead>}

              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dispatchOrders.map((dispatchOrder) => {
              const isDraft = dispatchOrder.DOGEstado === "DRAFT";
              const isEmitted = dispatchOrder.DOGEstado === "EMITTED";
              const isDispatched = dispatchOrder.DOGEstado === "DISPATCHED";
              const isVoided = dispatchOrder.DOGEstado === "VOIDED";
              const signedDocumentMissing =
                isSignedDocumentMissing(dispatchOrder);

              const getStatusBadgeVariant = () => {
                if (isDraft) return "outline";
                if (isDispatched) return "default";
                return "default";
              };

              const getStatusBadgeClassName = () => {
                if (isDraft) return "border-yellow-500 text-yellow-700";
                if (isDispatched) return "bg-blue-600 text-white";
                if (isVoided) return "bg-gray-600 text-white";
                if (isEmitted) return "bg-purple-600 text-white";
                return "bg-green-600 text-white";
              };

              return (
                <TableRow key={dispatchOrder.DOGId}>
                  <TableCell className="font-medium">
                    #{dispatchOrder.DOGNro}
                  </TableCell>
                  <TableCell>
                    {dispatchOrder.DOGPurchaseOrder || "N/A"}
                  </TableCell>
                  <TableCell>
                    {dispatchOrder.cltemae.CRazonSocial || "N/A"}
                  </TableCell>
                  <TableCell>
                    {formatearFecha(dispatchOrder.DOGFechaCreado, {
                      conTiempo: true,
                    })}
                  </TableCell>
                  <TableCell>
                    {dispatchOrder.vendedor?.VNombre || "N/A"}
                  </TableCell>
                  {canViewPrices && (
                    <TableCell>
                      <span className="text-muted-foreground">
                        {formatearMoneda(dispatchOrder.DOGValorTotalNeto)}
                      </span>
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <Badge
                        variant={getStatusBadgeVariant()}
                        className={getStatusBadgeClassName()}
                      >
                        {dispatchOrderUtils.obtenerEstadoLabel(
                          dispatchOrder.DOGEstado,
                        )}
                      </Badge>
                      {signedDocumentMissing && <SignedDocumentMissingBadge />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open Menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            className="text-green-800"
                            href={`/dispatch-orders/${dispatchOrder.DOGOrgSecuencia}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        {showTestPdfDownload && (
                          <DropdownMenuItem
                            className="text-muted-foreground"
                            disabled={pdfTestDownloadingSecuencia !== null}
                            onClick={async () => {
                              try {
                                setPdfTestDownloadingSecuencia(
                                  dispatchOrder.DOGOrgSecuencia,
                                );
                                await dispatchOrderApi.downloadDispatchOrderPDF(
                                  dispatchOrder.DOGOrgSecuencia,
                                );
                              } catch (err) {
                                console.error("Test PDF download failed:", err);
                              } finally {
                                setPdfTestDownloadingSecuencia(null);
                              }
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF (test)
                          </DropdownMenuItem>
                        )}
                        {!isVoided && (
                          <>
                            {isDraft && (
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/dispatch-orders/edit/${dispatchOrder.DOGOrgSecuencia}`}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {isDraft && (
                              <DropdownMenuItem
                                asChild
                                className="text-blue-600"
                              >
                                <Link
                                  href={`/dispatch-orders/emit/${dispatchOrder.DOGOrgSecuencia}`}
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Emit
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {isEmitted && (
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/dispatch-orders/edit/${dispatchOrder.DOGOrgSecuencia}`}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit items
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {isEmitted && (
                              <DropdownMenuItem
                                className="text-purple-600"
                                disabled={
                                  dispatchOrder.DOGEmittedPdfNeedsWarehouseRefresh
                                }
                                title={
                                  dispatchOrder.DOGEmittedPdfNeedsWarehouseRefresh
                                    ? "The items changed after the last emission. Re-emit the order before dispatching."
                                    : undefined
                                }
                                onClick={() => {
                                  if (
                                    dispatchOrder.DOGEmittedPdfNeedsWarehouseRefresh
                                  ) {
                                    return;
                                  }
                                  setSelectedDispatchOrderSequence(
                                    dispatchOrder.DOGOrgSecuencia,
                                  );
                                  setDispatchDialogOpen(true);
                                }}
                              >
                                <Truck className="h-4 w-4 mr-2" />
                                Dispatch
                              </DropdownMenuItem>
                            )}
                            {isEmitted &&
                              dispatchOrder.DOGEmittedPdfNeedsWarehouseRefresh && (
                                <DropdownMenuItem
                                  className="text-amber-700"
                                  disabled={
                                    regenerateEmittedPdf.isPending &&
                                    regeneratingPdfSecuencia ===
                                      dispatchOrder.DOGOrgSecuencia
                                  }
                                  onClick={() => {
                                    setReemitOrder(dispatchOrder);
                                  }}
                                >
                                  <RefreshCw className="h-4 w-4 mr-2" />
                                  Re-emit & notify
                                </DropdownMenuItem>
                              )}
                            {signedDocumentMissing && (
                              <DropdownMenuItem
                                className="text-amber-700"
                                onClick={() => {
                                  setSignedDocumentSequence(
                                    dispatchOrder.DOGOrgSecuencia,
                                  );
                                }}
                              >
                                <Upload className="h-4 w-4 mr-2" />
                                Upload signed document
                              </DropdownMenuItem>
                            )}
                            {isDispatched && (
                              <DropdownMenuItem
                                className="text-blue-600"
                                onClick={() => {
                                  invoiceConversion.openModal(dispatchOrder);
                                }}
                              >
                                <FileText className="h-4 w-4 mr-2" />
                                Convert to Invoice
                              </DropdownMenuItem>
                            )}
                            {isDispatched && (
                              <DropdownMenuItem
                                className="text-orange-600"
                                onClick={() => {
                                  setSelectedDispatchOrderForReturn(
                                    dispatchOrder,
                                  );
                                  setReturnDialogOpen(true);
                                }}
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Return Inventory
                              </DropdownMenuItem>
                            )}
                            {(isEmitted || isDispatched) && (
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  annulment.openModal(dispatchOrder);
                                }}
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Void
                              </DropdownMenuItem>
                            )}
                            {isDraft && onDelete && (
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() =>
                                  onDelete({
                                    sequence: dispatchOrder.DOGOrgSecuencia,
                                    number: dispatchOrder.DOGNro,
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
        emptyMessage="No dispatch orders found"
        itemLabel="dispatch orders"
      />

      {/* Dispatch Dialog */}
      {selectedDispatchOrderSequence !== null && (
        <DispatchOrderDialog
          open={dispatchDialogOpen}
          onOpenChange={(open) => {
            setDispatchDialogOpen(open);
            if (!open) {
              setSelectedDispatchOrderSequence(null);
            }
          }}
          dispatchOrderSequence={selectedDispatchOrderSequence}
          onSuccess={() => {
            onDispatch?.();
          }}
        />
      )}

      {/* Upload signed document Dialog */}
      {signedDocumentSequence !== null && (
        <DispatchOrderSignedDocumentDialog
          open
          onOpenChange={(open) => {
            if (!open) setSignedDocumentSequence(null);
          }}
          dispatchOrderSequence={signedDocumentSequence}
        />
      )}

      {/* Return Inventory Dialog */}
      {selectedDispatchOrderForReturn && (
        <DispatchOrderReturnDialog
          open={returnDialogOpen}
          onOpenChange={(open) => {
            setReturnDialogOpen(open);
            if (!open) {
              setSelectedDispatchOrderForReturn(null);
            }
          }}
          dispatchOrder={selectedDispatchOrderForReturn}
        />
      )}

      {/* Convert to Invoice Modal */}
      {invoiceConversion.selectedDispatchOrder && (
        <DispatchOrderToInvoiceModal
          isOpen={invoiceConversion.isModalOpen}
          onClose={invoiceConversion.closeModal}
          onConfirm={invoiceConversion.handleConfirm}
          dispatchOrder={invoiceConversion.selectedDispatchOrder}
          isCreating={invoiceConversion.isCreating}
        />
      )}

      {/* Annul Modal */}
      {annulment.selectedDispatchOrder && (
        <DispatchOrderAnnulModal
          isOpen={annulment.isModalOpen}
          onClose={annulment.closeModal}
          onConfirm={annulment.handleConfirm}
          dispatchOrder={annulment.selectedDispatchOrder}
          isAnulling={annulment.isAnulling}
        />
      )}

      {/* Re-emit recipient dialog */}
      <EmailRecipientsDialog
        open={reemitOrder !== null}
        onOpenChange={(open) => {
          if (!open) setReemitOrder(null);
        }}
        title="Re-emit dispatch order"
        description="The updated document will be sent to the warehouse and to the client recipients below."
        defaultEmails={
          reemitOrder
            ? [reemitOrder.DOGCorreo1, reemitOrder.DOGCorreo2]
            : []
        }
        documentLabel="dispatch order"
        confirmLabel="Re-emit & send"
        allowSkipEmail
        skipEmailConfirmLabel={REEMIT_SKIP_EMAIL_LABEL}
        skipEmailHint={REEMIT_SKIP_EMAIL_HINT}
        onConfirm={async (emails, { sendEmail }) => {
          if (!reemitOrder) return;
          setRegeneratingPdfSecuencia(reemitOrder.DOGOrgSecuencia);
          try {
            await regenerateEmittedPdf.mutateAsync({
              secuencia: reemitOrder.DOGOrgSecuencia,
              emails,
              sendEmail,
            });
            toast({
              title: "Dispatch order re-emitted",
              description: reemitToastDescription(sendEmail),
            });
          } finally {
            setRegeneratingPdfSecuencia(null);
          }
        }}
      />
    </div>
  );
};
