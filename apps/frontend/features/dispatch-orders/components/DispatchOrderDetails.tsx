"use client";

import { useState } from "react";
import {
  useDispatchOrder,
  useRegenerateEmittedDispatchPdf,
} from "../hooks/useDispatchOrders";
import { useDispatchOrderModal } from "../hooks/useDispatchOrderModal";
import { useDispatchOrderDocuments } from "../hooks/useDispatchOrderDocuments";
import { DispatchOrderEmitModal } from "./DispatchOrderEmitModal";
import { DispatchOrderDocumentList } from "./DispatchOrderDocumentList";
import { DispatchOrderReturnDialog } from "./DispatchOrderReturnDialog";
import { DispatchOrderDialog } from "./DispatchOrderDialog";
import { DispatchOrderSignedDocumentDialog } from "./DispatchOrderSignedDocumentDialog";
import {
  SignedDocumentReminder,
  isSignedDocumentMissing,
} from "./SignedDocumentReminder";
import { DispatchOrderToInvoiceModal } from "./DispatchOrderToInvoiceModal";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  FileText,
  Building2,
  User,
  MapPin,
  Phone,
  Calendar,
  DollarSign,
  ArrowLeft,
  Send,
  Edit,
  Trash2,
  Package,
  Mail,
  RotateCcw,
  Truck,
  XCircle,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  dispatchOrderApi,
  dispatchOrderUtils,
} from "../services/dispatch-order-api";
import { ResendDocumentButton } from "@/components/shared/resend-document-button";
import { EmailRecipientsDialog } from "@/components/shared/email-recipients-dialog";
import {
  REEMIT_SKIP_EMAIL_HINT,
  REEMIT_SKIP_EMAIL_LABEL,
  reemitToastDescription,
} from "../utils/reemit-email";
import { useDispatchOrderToInvoice } from "../hooks/useDispatchOrderToInvoice";
import { useDispatchOrderAnnulment } from "../hooks/useDispatchOrderAnnulment";
import { DispatchOrderAnnulModal } from "./DispatchOrderAnnulModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { TipoPropositoMovkar } from "@/features/movement-types";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/use-toast";
import { getItemPallets } from "../utils/pallets";

interface DispatchOrderDetailsProps {
  dispatchOrderSequence: string;
}

export function DispatchOrderDetails({
  dispatchOrderSequence,
}: DispatchOrderDetailsProps) {
  const {
    data: dispatchOrder,
    isLoading,
    error,
  } = useDispatchOrder(parseInt(dispatchOrderSequence));

  // Hook for page actions
  const dispatchOrderModal = useDispatchOrderModal();
  const router = useRouter();
  const { hasAnyRole } = useRole();
  const canViewPrices = hasAnyRole(["admin"]);
  const isDraft = dispatchOrder?.DOGEstado === "DRAFT";
  const isEmitted = dispatchOrder?.DOGEstado === "EMITTED";
  const isDispatched = dispatchOrder?.DOGEstado === "DISPATCHED";
  const isInvoiced = dispatchOrder?.DOGEstado === "INVOICED";
  const signedDocumentMissing = dispatchOrder
    ? isSignedDocumentMissing(dispatchOrder)
    : false;
  const isVoided = dispatchOrder?.DOGEstado === "VOIDED";
  const needsPdfRefresh =
    Boolean(isEmitted) &&
    Boolean(dispatchOrder?.DOGEmittedPdfNeedsWarehouseRefresh);

  const regenerateEmittedPdf = useRegenerateEmittedDispatchPdf();
  const { toast } = useToast();

  // State for return dialog
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  // State for dispatch dialog
  const [isDispatchDialogOpen, setIsDispatchDialogOpen] = useState(false);
  // State for the "upload signed document" dialog
  const [isSignedDocumentDialogOpen, setIsSignedDocumentDialogOpen] =
    useState(false);
  // State for re-emit recipient dialog
  const [isReemitDialogOpen, setIsReemitDialogOpen] = useState(false);

  // Hook for invoice conversion
  const invoiceConversion = useDispatchOrderToInvoice();
  // Hook for annulment
  const annulment = useDispatchOrderAnnulment();

  // Fetch documents as soon as the order is emitted (the PDF is generated on emit)
  const { data: documentsData, isLoading: isLoadingDocuments } =
    useDispatchOrderDocuments(
      parseInt(dispatchOrderSequence),
      (isEmitted || isDispatched || isInvoiced) && !!dispatchOrder,
      isEmitted,
    );

  // Prepare information sections
  const sections: EntitySection[] = dispatchOrder
    ? [
        {
          title: "Dispatch Order Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Dispatch Order Number",
              value: `#${dispatchOrder.DOGNro}`,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Purchase Order",
              value: dispatchOrder.DOGPurchaseOrder || "N/A",
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Status",
              value: dispatchOrderUtils.obtenerEstadoLabel(
                dispatchOrder.DOGEstado,
              ),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Created Date",
              value: formatearFecha(dispatchOrder.DOGFechaCreado, {
                conTiempo: true,
              }),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Issue Date",
              value: formatearFecha(dispatchOrder.DOGFechaEmision, {
                conTiempo: true,
              }),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(dispatchOrder.DOGFechaDespacho
              ? [
                  {
                    label: "Dispatch Date",
                    value: formatearFecha(dispatchOrder.DOGFechaDespacho, {
                      conTiempo: true,
                    }),
                    icon: (
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            {
              label: "Due Date",
              value: formatearFecha(dispatchOrder.DOGFechaVencimiento, {
                conTiempo: true,
              }),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Client Information",
          icon: <Building2 className="h-5 w-5" />,
          fields: [
            {
              label: "Business Name",
              value: dispatchOrder.cltemae?.CRazonSocial || "N/A",
              icon: <Building2 className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Contact Name",
              value: dispatchOrder.cltemae?.CNombreCliente || "N/A",
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "NIT/ID",
              value: dispatchOrder.cltemae?.CNitCedula || "N/A",
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        ...(dispatchOrder.vendedor
          ? [
              {
                title: "Vendor Information",
                icon: <User className="h-5 w-5" />,
                fields: [
                  {
                    label: "Vendor Name",
                    value: `${dispatchOrder.vendedor.VNombre}`,
                    icon: <User className="h-4 w-4 text-muted-foreground" />,
                  },
                ],
              },
            ]
          : []),
        {
          title: "Delivery Information",
          icon: <MapPin className="h-5 w-5" />,
          fields: [
            {
              label: "Pick-up Address",
              value: dispatchOrder.DOGPickup || "N/A",
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Delivery Address",
              value: dispatchOrder.DOGDireccionEntrega || "N/A",
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Delivery City",
              value: dispatchOrder.ciudad?.nombre || "N/A",
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone 1",
              value: dispatchOrder.DOGTelefono1 || "N/A",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone 2",
              value: dispatchOrder.DOGTelefono2 || "N/A",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email 1",
              value: dispatchOrder.DOGCorreo1 || "N/A",
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email 2",
              value: dispatchOrder.DOGCorreo2 || "N/A",
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Dispatch Order Items",
          icon: <FileText className="h-5 w-5" />,
          fields: [],
          customContent: (
            <div className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Lot #</TableHead>
                    <TableHead>Package list #</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Pallets</TableHead>
                    {canViewPrices && (
                      <>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>IVA</TableHead>
                        <TableHead>Total</TableHead>
                      </>
                    )}

                    <TableHead>Avg KG/Unit</TableHead>
                    <TableHead>Total KG</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dispatchOrder.dispatchOrderU?.map((item, index) => {
                    const subtotal =
                      Number(item.DOUCantidad) *
                      Number(item.DOUVrUnitario || 0);
                    const descuento =
                      subtotal * (Number(item.DOUDescuento) / 100);
                    const subtotalConDescuento = subtotal - descuento;
                    const iva = Number(item.DOUDetalle);
                    const total = subtotalConDescuento + iva;

                    return (
                      <TableRow key={index}>
                        <TableCell>
                          {item.invcaruni?.CKDescripcion || "N/A"}
                          {item.invcaruni?.origenPais?.nombre && (
                            <div className="text-xs text-muted-foreground">
                              Origin: {item.invcaruni.origenPais.nombre}
                            </div>
                          )}
                          {item.dispatchAsInvcaruni && (
                            <div className="text-xs font-medium text-amber-600">
                              → Dispatched as:{" "}
                              {item.dispatchAsInvcaruni.CKDescripcion}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{item.DOULote}</TableCell>
                        <TableCell>{item.DOUNroDocumento || "N/A"}</TableCell>
                        <TableCell>{item.DOUCantidad}</TableCell>
                        <TableCell>{getItemPallets(item).toFixed(2)}</TableCell>
                        {canViewPrices && (
                          <>
                            <TableCell>
                              {formatearMoneda(Number(item.DOUVrUnitario || 0))}
                            </TableCell>
                            <TableCell>{item.DOUDescuento}%</TableCell>
                            <TableCell>
                              {item.DOUTieneImpuesto
                                ? formatearMoneda(iva)
                                : "N/A"}
                            </TableCell>
                            <TableCell className="font-medium">
                              {formatearMoneda(item.DOUVrNeto)}
                            </TableCell>
                            <TableCell>
                          {Number(
                            item.invcaruni?.CKPesoPromedioKg ?? 0,
                          ).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {Number(item.DOUPesoTotalKg ?? 0).toFixed(2)}
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {canViewPrices && (
                <div className="mt-4 flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">
                        {formatearMoneda(dispatchOrder.DOGValorTotalBruto)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Total Discounts:
                      </span>
                      <span className="font-medium">
                        - {formatearMoneda(dispatchOrder.DOGTotalDescuento)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">IVA:</span>
                      <span className="font-medium">
                        {formatearMoneda(dispatchOrder.DOGTotalIVA)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="font-semibold">Total:</span>
                      <span className="font-bold text-lg">
                        {formatearMoneda(dispatchOrder.DOGValorTotalNeto)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="mt-4 flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Total Pallets:
                    </span>
                    <span className="font-medium">
                      {(dispatchOrder.dispatchOrderU ?? [])
                        .reduce((sum, item) => sum + getItemPallets(item), 0)
                        .toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Total Weight (KG):
                    </span>
                    <span className="font-medium">
                      {Number(dispatchOrder.DOGPesoTotalKg ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
        ...(dispatchOrder.dispatchOrderReturns &&
        dispatchOrder.dispatchOrderReturns.length > 0
          ? [
              {
                title: "Inventory Returns",
                icon: <RotateCcw className="h-5 w-5" />,
                fields: [],
                customContent: (() => {
                  const returns = dispatchOrder.dispatchOrderReturns.filter(
                    (item) =>
                      item.tipoMovimiento?.TProposito ===
                      TipoPropositoMovkar.DISPATCH_ORDER_DEVOLUCION,
                  );

                  const totalReturns = returns.reduce(
                    (sum, r) => sum + Number(r.DOUVrNeto),
                    0,
                  );
                  const totalQuantityReturned = returns.reduce(
                    (sum, r) => sum + Number(r.DOUCantidad),
                    0,
                  );

                  return (
                    <div className="mt-4 space-y-6">
                      {/* Returns Table */}
                      <div>
                        <h4 className="text-sm font-semibold mb-2">
                          Returned Items
                        </h4>
                        {returns.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead>Lot #</TableHead>
                                <TableHead>Package list #</TableHead>
                                <TableHead>Quantity</TableHead>
                                {canViewPrices && (
                                  <>
                                    <TableHead>Unit Price</TableHead>
                                    <TableHead>Total Value</TableHead>
                                  </>
                                )}
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {returns.map((returnItem) => (
                                <TableRow key={returnItem.DOUId}>
                                  <TableCell>
                                    {returnItem.creadoOModificado
                                      ? formatearFecha(
                                          returnItem.creadoOModificado,
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {returnItem.invcaruni?.CKDescripcion ||
                                      "N/A"}
                                    {returnItem.invcaruni?.origenPais
                                      ?.nombre && (
                                      <div className="text-xs text-muted-foreground">
                                        Ref:{" "}
                                        {returnItem.invcaruni.origenPais.nombre}
                                      </div>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {returnItem.DOULote || "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {returnItem.DOUNroDocumento || "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {returnItem.DOUCantidad}
                                  </TableCell>
                                  {canViewPrices && (
                                    <>
                                      <TableCell>
                                        {formatearMoneda(
                                          Number(returnItem.DOUVrUnitario || 0),
                                        )}
                                      </TableCell>
                                      <TableCell className="font-medium text-red-600">
                                        {formatearMoneda(
                                          Number(returnItem.DOUVrNeto),
                                        )}
                                      </TableCell>
                                    </>
                                  )}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No returns recorded
                          </p>
                        )}
                      </div>

                      {/* Summary Section */}
                      {canViewPrices && (
                        <div className="mt-4 flex justify-end">
                          <div className="w-64 space-y-2">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Total Items Returned:
                              </span>
                              <span className="font-medium">
                                {totalQuantityReturned}
                              </span>
                            </div>
                            <div className="flex justify-between border-t pt-2">
                              <span className="font-semibold">
                                Total Value of Returns:
                              </span>
                              <span className="font-bold text-lg text-red-600">
                                {formatearMoneda(totalReturns)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })(),
              },
            ]
          : []),
        ...(signedDocumentMissing
          ? [
              {
                title: "Signed document pending",
                icon: <Upload className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <SignedDocumentReminder
                    onUpload={() => setIsSignedDocumentDialogOpen(true)}
                  />
                ),
              },
            ]
          : []),
        ...(documentsData?.documents
          ? [
              {
                title: isDispatched || isInvoiced
                  ? "Dispatch Documents (signed proof of delivery)"
                  : "Dispatch Documents",
                icon: <Package className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="mt-4">
                    <DispatchOrderDocumentList
                      documents={documentsData.documents}
                    />
                  </div>
                ),
              },
            ]
          : []),
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = isVoided
    ? [] // No actions available for voided orders
    : [
        ...(isDraft
          ? [
              {
                label: "Edit Dispatch Order",
                icon: <Edit className="h-6 w-6" />,
                onClick: () => {
                  router.push(`/dispatch-orders/edit/${dispatchOrderSequence}`);
                },
              },
              {
                label: "Emit Dispatch Order",
                icon: <Send className="h-6 w-6" />,
                onClick: () => {
                  router.push(`/dispatch-orders/emit/${dispatchOrderSequence}`);
                },
              },
              {
                label: "Delete Dispatch Order",
                icon: <Trash2 className="h-6 w-6" />,
                onClick: () => {
                  dispatchOrder &&
                    dispatchOrderModal.openDeleteModal({
                      sequence: dispatchOrder.DOGOrgSecuencia,
                      number: dispatchOrder.DOGNro,
                    });
                },
              },
            ]
          : []),
        ...(isEmitted && dispatchOrder
          ? [
              {
                label: "Edit Items",
                icon: <Edit className="h-6 w-6" />,
                onClick: () => {
                  router.push(`/dispatch-orders/edit/${dispatchOrderSequence}`);
                },
              },
              {
                label: "Dispatch",
                icon: <Truck className="h-6 w-6" />,
                onClick: () => {
                  if (!needsPdfRefresh) {
                    setIsDispatchDialogOpen(true);
                  }
                },
                disabled: needsPdfRefresh,
                disabledReason:
                  "The items changed after the last emission. Re-emit the order before dispatching.",
              },
              ...(needsPdfRefresh
                ? [
                    {
                      label: "Re-emit & notify",
                      icon: <RefreshCw className="h-6 w-6" />,
                      onClick: () => {
                        setIsReemitDialogOpen(true);
                      },
                      isLoading: regenerateEmittedPdf.isPending,
                    },
                  ]
                : []),
            ]
          : []),
        ...((isDispatched || isEmitted) && dispatchOrder
          ? [
              ...(isDispatched
                ? [
                    {
                      label: "Convert to Invoice",
                      icon: <FileText className="h-6 w-6" />,
                      onClick: () => {
                        dispatchOrder &&
                          invoiceConversion.openModal(dispatchOrder);
                      },
                    },
                    // Inventory only leaves the warehouse on dispatch, so only
                    // dispatched orders have anything to return.
                    {
                      label: "Return Inventory",
                      icon: <RotateCcw className="h-6 w-6" />,
                      onClick: () => {
                        setIsReturnDialogOpen(true);
                      },
                    },
                  ]
                : []),
              {
                label: "Void",
                icon: <XCircle className="h-6 w-6" />,
                onClick: () => {
                  dispatchOrder && annulment.openModal(dispatchOrder);
                },
                variant: "destructive" as const,
              },
            ]
          : []),
        ...((isEmitted || isDispatched || isInvoiced) && dispatchOrder
          ? [
              {
                label: "Resend by email",
                icon: null,
                onClick: () => {},
                customRender: (
                  <ResendDocumentButton
                    documentLabel="dispatch order"
                    defaultEmails={[
                      dispatchOrder.DOGCorreo1,
                      dispatchOrder.DOGCorreo2,
                    ]}
                    onSend={(emails, internalCopies) =>
                      dispatchOrderApi.resendDispatchOrder(
                        dispatchOrder.DOGOrgSecuencia,
                        emails,
                        internalCopies,
                      )
                    }
                  />
                ),
              },
            ]
          : []),
        ...((isDispatched || isInvoiced) && dispatchOrder
          ? [
              {
                label: "Upload signed document",
                icon: <Upload className="h-6 w-6" />,
                onClick: () => setIsSignedDocumentDialogOpen(true),
              },
            ]
          : []),
      ];

  return (
    <>
      <EntityDetails
        title={
          dispatchOrder
            ? `Dispatch Order #${dispatchOrder.DOGNro}`
            : "Dispatch Order Details"
        }
        subtitle={
          dispatchOrder?.cltemae
            ? `Client: ${dispatchOrder.cltemae.CRazonSocial}`
            : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        quickActions={quickActions}
        notFoundMessage="The dispatch order you are looking for does not exist or has been deleted."
        notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
        onBack={() => router.push("/dispatch-orders")}
      />

      {/* Emit Confirmation Modal */}
      <DispatchOrderEmitModal
        isOpen={dispatchOrderModal.isEmitModalOpen}
        onClose={dispatchOrderModal.closeEmitModal}
        onConfirm={dispatchOrderModal.handleEmitWithConfirmation}
        dispatchOrder={dispatchOrderModal.dispatchOrderAEmitir}
        isEmitting={dispatchOrderModal.isEmitting}
      />

      {/* Return Inventory Dialog */}
      {dispatchOrder && (
        <DispatchOrderReturnDialog
          open={isReturnDialogOpen}
          onOpenChange={setIsReturnDialogOpen}
          dispatchOrder={dispatchOrder}
        />
      )}

      {/* Dispatch Dialog */}
      {dispatchOrder && isEmitted && (
        <DispatchOrderDialog
          open={isDispatchDialogOpen}
          onOpenChange={setIsDispatchDialogOpen}
          dispatchOrderSequence={dispatchOrder.DOGOrgSecuencia}
          onSuccess={() => {
            // Optionally refresh or navigate
          }}
        />
      )}

      {/* Upload signed document Dialog */}
      {dispatchOrder && (isDispatched || isInvoiced) && (
        <DispatchOrderSignedDocumentDialog
          open={isSignedDocumentDialogOpen}
          onOpenChange={setIsSignedDocumentDialogOpen}
          dispatchOrderSequence={dispatchOrder.DOGOrgSecuencia}
        />
      )}

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={dispatchOrderModal.isDeleteModalOpen}
        onClose={dispatchOrderModal.closeDeleteModal}
        onConfirm={async () => {
          await dispatchOrderModal.handleDeleteWithConfirmation();
          router.push("/dispatch-orders");
        }}
        entity="dispatch order"
        entityName={
          dispatchOrderModal.dispatchOrderAEliminar
            ? `Dispatch Order #${dispatchOrderModal.dispatchOrderAEliminar.number}`
            : ""
        }
        isDeleting={dispatchOrderModal.isDeleting}
      />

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
      {dispatchOrder && (
        <EmailRecipientsDialog
          open={isReemitDialogOpen}
          onOpenChange={setIsReemitDialogOpen}
          title="Re-emit dispatch order"
          description="The updated document will be sent to the warehouse and to the client recipients below."
          defaultEmails={[
            dispatchOrder.DOGCorreo1,
            dispatchOrder.DOGCorreo2,
          ]}
          documentLabel="dispatch order"
          confirmLabel="Re-emit & send"
          allowSkipEmail
          skipEmailConfirmLabel={REEMIT_SKIP_EMAIL_LABEL}
          skipEmailHint={REEMIT_SKIP_EMAIL_HINT}
          onConfirm={async (emails, { sendEmail }) => {
            await regenerateEmittedPdf.mutateAsync({
              secuencia: dispatchOrder.DOGOrgSecuencia,
              emails,
              sendEmail,
            });
            toast({
              title: "Dispatch order re-emitted",
              description: reemitToastDescription(sendEmail),
            });
          }}
        />
      )}
    </>
  );
}
