"use client";

import { useDispatchOrder } from "../hooks/useDispatchOrders";
import { useDispatchOrderModal } from "../hooks/useDispatchOrderModal";
import { useDispatchOrderDocuments } from "../hooks/useDispatchOrderDocuments";
import { DispatchOrderEmitModal } from "./DispatchOrderEmitModal";
import { DispatchOrderDocumentList } from "./DispatchOrderDocumentList";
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
} from "lucide-react";
import { useRouter } from "next/navigation";
import { dispatchOrderUtils } from "../services/dispatch-order-api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  const isDraft = dispatchOrder?.DOGEstado === "DRAFT";
  const isDispatched = dispatchOrder?.DOGEstado === "DISPATCHED";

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
              label: "Status",
              value: dispatchOrderUtils.obtenerEstadoLabel(
                dispatchOrder.DOGEstado
              ),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Created Date",
              value: dispatchOrderUtils.formatearFecha(
                dispatchOrder.DOGFechaCreado
              ),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Issue Date",
              value: dispatchOrderUtils.formatearFecha(
                dispatchOrder.DOGFechaEmision
              ),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(dispatchOrder.DOGFechaDespacho
              ? [
                  {
                    label: "Dispatch Date",
                    value: dispatchOrderUtils.formatearFecha(
                      dispatchOrder.DOGFechaDespacho
                    ),
                    icon: (
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            {
              label: "Due Date",
              value: dispatchOrderUtils.formatearFecha(
                dispatchOrder.DOGFechaVencimiento
              ),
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
                    <TableHead>Quantity</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>IVA</TableHead>
                    <TableHead>Total</TableHead>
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
                          {item.invcaruni?.CKReferencia && (
                            <div className="text-xs text-muted-foreground">
                              Ref: {item.invcaruni.CKReferencia}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{item.DOULote}</TableCell>
                        <TableCell>{item.DOUCantidad}</TableCell>
                        <TableCell>
                          {dispatchOrderUtils.formatearMoneda(
                            Number(item.DOUVrUnitario || 0)
                          )}
                        </TableCell>
                        <TableCell>{item.DOUDescuento}%</TableCell>
                        <TableCell>
                          {item.DOUTieneImpuesto
                            ? dispatchOrderUtils.formatearMoneda(iva)
                            : "N/A"}
                        </TableCell>
                        <TableCell className="font-medium">
                          {dispatchOrderUtils.formatearMoneda(total)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="font-medium">
                      {dispatchOrderUtils.formatearMoneda(
                        dispatchOrderUtils.calcularTotalDispatchOrder(
                          dispatchOrder
                        ) -
                          (dispatchOrder.dispatchOrderU?.reduce(
                            (sum, item) => sum + Number(item.DOUDetalle),
                            0
                          ) || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IVA:</span>
                    <span className="font-medium">
                      {dispatchOrderUtils.formatearMoneda(
                        dispatchOrder.dispatchOrderU?.reduce(
                          (sum, item) => sum + Number(item.DOUDetalle),
                          0
                        ) || 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-lg">
                      {dispatchOrderUtils.formatearMoneda(
                        dispatchOrderUtils.calcularTotalDispatchOrder(
                          dispatchOrder
                        )
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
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
                      dispatchOrderSequence={parseInt(dispatchOrderSequence)}
                      onDocumentDeleted={() => {
                        // Refetch documents
                        window.location.reload();
                      }}
                    />
                  </div>
                ),
              },
            ]
          : []),
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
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
              dispatchOrder && dispatchOrderModal.openEmitModal(dispatchOrder);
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
    </>
  );
}
