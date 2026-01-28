"use client";

import { useState } from "react";
import { useDispatchOrder } from "../hooks/useDispatchOrders";
import { useDispatchOrderModal } from "../hooks/useDispatchOrderModal";
import { useDispatchOrderDocuments } from "../hooks/useDispatchOrderDocuments";
import { DispatchOrderEmitModal } from "./DispatchOrderEmitModal";
import { DispatchOrderDocumentList } from "./DispatchOrderDocumentList";
import { DispatchOrderReturnDialog } from "./DispatchOrderReturnDialog";
import { DispatchOrderDialog } from "./DispatchOrderDialog";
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
} from "lucide-react";
import { useRouter } from "next/navigation";
import { dispatchOrderUtils } from "../services/dispatch-order-api";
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
  const canViewPrices = hasAnyRole(["admin", "org_admin"]);
  const isDraft = dispatchOrder?.DOGEstado === "DRAFT";
  const isEmitted = dispatchOrder?.DOGEstado === "EMITTED";
  const isDispatched = dispatchOrder?.DOGEstado === "DISPATCHED";
  const isAnulated = dispatchOrder?.DOGEstado === "ANULATED";

  // State for return dialog
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  // State for dispatch dialog
  const [isDispatchDialogOpen, setIsDispatchDialogOpen] = useState(false);

  // Hook for invoice conversion
  const invoiceConversion = useDispatchOrderToInvoice();
  // Hook for annulment
  const annulment = useDispatchOrderAnnulment();

  // Fetch documents if dispatched
  const { data: documentsData, isLoading: isLoadingDocuments } =
    useDispatchOrderDocuments(
      parseInt(dispatchOrderSequence),
      isDispatched && !!dispatchOrder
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
                dispatchOrder.DOGEstado
              ),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Created Date",
              value: formatearFecha(dispatchOrder.DOGFechaCreado),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Issue Date",
              value: formatearFecha(dispatchOrder.DOGFechaEmision),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(dispatchOrder.DOGFechaDespacho
              ? [
                  {
                    label: "Dispatch Date",
                    value: formatearFecha(dispatchOrder.DOGFechaDespacho),
                    icon: (
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            {
              label: "Due Date",
              value: formatearFecha(dispatchOrder.DOGFechaVencimiento),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Payment Type",
              value: dispatchOrderUtils.obtenerTipoPagoLabel(
                dispatchOrder.DOGPago
              ),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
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
        ...(dispatchOrder.DOGPago === "CREDITO" &&
        (dispatchOrder.DOGCondicion1 ||
          dispatchOrder.DOGCondicion2 ||
          dispatchOrder.DOGCondicion3)
          ? [
              {
                title: "Payment Conditions",
                icon: <FileText className="h-5 w-5" />,
                fields: [
                  ...(dispatchOrder.DOGCondicion1
                    ? [
                        {
                          label: "Condition 1",
                          value: dispatchOrder.DOGCondicion1,
                          icon: (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                  ...(dispatchOrder.DOGCondicion2
                    ? [
                        {
                          label: "Condition 2",
                          value: dispatchOrder.DOGCondicion2,
                          icon: (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                  ...(dispatchOrder.DOGCondicion3
                    ? [
                        {
                          label: "Condition 3",
                          value: dispatchOrder.DOGCondicion3,
                          icon: (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                ],
              },
            ]
          : []),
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
                    <TableHead>Lot Document #</TableHead>
                    <TableHead>Quantity</TableHead>

                    {canViewPrices && (
                      <>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>IVA</TableHead>
                        <TableHead>Total</TableHead>
                      </>
                    )}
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
                          {item.invcaruni?.CKOrigen && (
                            <div className="text-xs text-muted-foreground">
                              Ref: {item.invcaruni.CKOrigen}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{item.DOULote}</TableCell>
                        <TableCell>{item.DOUNroDocumento || "N/A"}</TableCell>
                        <TableCell>{item.DOUCantidad}</TableCell>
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
                      TipoPropositoMovkar.DISPATCH_ORDER_DEVOLUCION
                  );

                  const totalReturns = returns.reduce(
                    (sum, r) => sum + Number(r.DOUVrNeto),
                    0
                  );
                  const totalQuantityReturned = returns.reduce(
                    (sum, r) => sum + Number(r.DOUCantidad),
                    0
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
                                <TableHead>Lot Document #</TableHead>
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
                                      ? formatearFecha(returnItem.creadoOModificado)
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {returnItem.invcaruni?.CKDescripcion ||
                                      "N/A"}
                                    {returnItem.invcaruni?.CKOrigen && (
                                      <div className="text-xs text-muted-foreground">
                                        Ref: {returnItem.invcaruni.CKOrigen}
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
                                          Number(returnItem.DOUVrUnitario || 0)
                                        )}
                                      </TableCell>
                                      <TableCell className="font-medium text-red-600">
                                        {formatearMoneda(
                                          Number(returnItem.DOUVrNeto)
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
        ...(isDispatched && documentsData?.documents
          ? [
              {
                title: "Dispatch Documents",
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
  const quickActions: EntityAction[] = isAnulated
    ? [] // No actions available for anulated orders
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
                label: "Dispatch",
                icon: <Truck className="h-6 w-6" />,
                onClick: () => {
                  setIsDispatchDialogOpen(true);
                },
              },
            ]
          : []),
        ...((isDispatched || isEmitted) && dispatchOrder
          ? [
              ...(isDispatched ? [{
                label: "Convert to Invoice",
                icon: <FileText className="h-6 w-6" />,
                onClick: () => {
                  dispatchOrder && invoiceConversion.openModal(dispatchOrder);
                },
              }] : []),
              {
                label: "Return Inventory",
                icon: <RotateCcw className="h-6 w-6" />,
                onClick: () => {
                  setIsReturnDialogOpen(true);
                },
              },
              {
                label: "Annul",
                icon: <XCircle className="h-6 w-6" />,
                onClick: () => {
                  dispatchOrder && annulment.openModal(dispatchOrder);
                },
                variant: "destructive" as const,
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
    </>
  );
}
