"use client";

import { useState } from "react";
import { useFactura } from "../hooks/useFacturas";
import { useFacturaModal } from "../hooks/useFacturasModal";
import { useDispatchOrderDocuments } from "../hooks/useDispatchOrderDocuments";
import { FacturasEmitModal } from "./FacturasEmitModal";
import { facturaUtils } from "../services/factura-api";
// import { FacturasDocumentList } from "./FacturasDocumentList";
// import { FacturasReturnDialog } from "./FacturasReturnDialog";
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
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { EstadoFactura } from "../types/server-types";

interface FacturasDetailsProps {
  facturaSequence: string;
}

export function FacturasDetails({ facturaSequence }: FacturasDetailsProps) {
  const {
    data: factura,
    isLoading,
    error,
  } = useFactura(parseInt(facturaSequence));

  // Hook for page actions
  const facturaModal = useFacturaModal();
  const router = useRouter();
  const isActive = factura?.FGEstado === EstadoFactura.ACTIVE;
  const isPaid = factura?.FGEstado === EstadoFactura.PAID;

  // State for return dialog
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);

  // Fetch documents if dispatched
  // const { data: documentsData, isLoading: isLoadingDocuments } =
  //   useDispatchOrderDocuments(
  //     parseInt(dispatchOrderSequence),
  //     isDispatched && !!dispatchOrder
  //   );

  // Prepare information sections
  const sections: EntitySection[] = factura
    ? [
        {
          title: "Dispatch Order Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Dispatch Order Number",
              value: `#${factura.FGNro}`,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Purchase Order",
              value: factura.FGPurchaseOrder || "N/A",
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Status",
              value: factura.FGEstado,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Created Date",
              value: formatearFecha(factura.FGFechaCreado),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Issue Date",
              value: formatearFecha(factura.FGFechaVencimiento),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(factura.FGFechaPago
              ? [
                  {
                    label: "Dispatch Date",
                    value: formatearFecha(factura.FGFechaPago),
                    icon: (
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    ),
                  },
                ]
              : []),
            {
              label: "Due Date",
              value: formatearFecha(factura.FGFechaVencimiento),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Payment Type",
              value: facturaUtils.obtenerTipoPagoLabel(factura.FGPago),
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
              value: factura.cltemae?.CRazonSocial || "N/A",
              icon: <Building2 className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Contact Name",
              value: factura.cltemae?.CNombreCliente || "N/A",
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "NIT/ID",
              value: factura.cltemae?.CNitCedula || "N/A",
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        ...(factura.vendedor
          ? [
              {
                title: "Vendor Information",
                icon: <User className="h-5 w-5" />,
                fields: [
                  {
                    label: "Vendor Name",
                    value: `${factura.vendedor.VNombre}`,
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
              value: factura.FGDireccionEntrega || "N/A",
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Delivery City",
              value: factura.ciudad?.nombre || "N/A",
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone 1",
              value: factura.FGTelefono1 || "N/A",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone 2",
              value: factura.FGTelefono2 || "N/A",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email 1",
              value: factura.FGCorreo1 || "N/A",
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email 2",
              value: factura.FGCorreo2 || "N/A",
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        ...(factura.FGPago === "CREDITO" &&
        (factura.FGCondicion1 || factura.FGCondicion2 || factura.FGCondicion3)
          ? [
              {
                title: "Payment Conditions",
                icon: <FileText className="h-5 w-5" />,
                fields: [
                  ...(factura.FGCondicion1
                    ? [
                        {
                          label: "Condition 1",
                          value: factura.FGCondicion1,
                          icon: (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                  ...(factura.FGCondicion2
                    ? [
                        {
                          label: "Condition 2",
                          value: factura.FGCondicion2,
                          icon: (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                  ...(factura.FGCondicion3
                    ? [
                        {
                          label: "Condition 3",
                          value: factura.FGCondicion3,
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
                  {factura.facturau?.map((item, index) => {
                    const subtotal =
                      Number(item.FUCantidad) * Number(item.FUVrUnitario || 0);
                    const descuento =
                      subtotal * (Number(item.FUDescuento) / 100);
                    const subtotalConDescuento = subtotal - descuento;
                    const iva = Number(item.FUDetalle);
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
                        <TableCell>{item.FULote}</TableCell>
                        <TableCell>{item.FUCantidad}</TableCell>

                        <TableCell>
                          {formatearMoneda(Number(item.FUVrUnitario || 0))}
                        </TableCell>
                        <TableCell>{item.FUDescuento}%</TableCell>
                        <TableCell>
                          {item.FUTieneImpuesto ? formatearMoneda(iva) : "N/A"}
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatearMoneda(total)}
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
                      {formatearMoneda(
                        facturaUtils.calcularTotalFactura(factura) -
                          (factura.facturau?.reduce(
                            (sum, item) => sum + Number(item.FUDetalle),
                            0
                          ) || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IVA:</span>
                    <span className="font-medium">
                      {formatearMoneda(
                        factura.facturau?.reduce(
                          (sum, item) => sum + Number(item.FUDetalle),
                          0
                        ) || 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-lg">
                      {formatearMoneda(
                        facturaUtils.calcularTotalFactura(factura)
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
        // ...(isDispatched && documentsData?.documents
        //   ? [
        //       {
        //         title: "Dispatch Documents",
        //         icon: <Package className="h-5 w-5" />,
        //         fields: [],
        //         customContent: (
        //           <div className="mt-4">
        //             <DispatchOrderDocumentList
        //               documents={documentsData.documents}
        //             />
        //           </div>
        //         ),
        //       },
        //     ]
        //   : []),
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    ...(factura?.FGEstado === EstadoFactura.ACTIVE
      ? [
          //  {
          //   label: "Edit Invoice",
          //   icon: <Edit className="h-6 w-6" />,
          //   onClick: () => {
          //     router.push(`/invoices/edit/${facturaSequence}`);
          //   },
          // },
          // {
          //   label: "Emit Invoice",
          //   icon: <Send className="h-6 w-6" />,
          //   onClick: () => {
          //     router.push(`/dispatch-orders/emit/${dispatchOrderSequence}`);
          //   },
          // },
          // {
          //   label: "Delete Dispatch Order",
          //   icon: <Trash2 className="h-6 w-6" />,
          //   onClick: () => {
          //     dispatchOrder &&
          //       dispatchOrderModal.openDeleteModal({
          //         sequence: factura.FGOrgSecuencia,
          //         number: factura.FGNro,
          //       });
          //   },
          // },
        ]
      : []),
    // ...(isDispatched && dispatchOrder
    //   ? [
    //       {
    //         label: "Return Inventory",
    //         icon: <RotateCcw className="h-6 w-6" />,
    //         onClick: () => {
    //           setIsReturnDialogOpen(true);
    //         },
    //       },
    //     ]
    //   : []),
  ];

  return (
    <>
      <EntityDetails
        title={factura ? `Invoice #${factura.FGNro}` : "Invoice Details"}
        subtitle={
          factura?.cltemae ? `Client: ${factura.cltemae.CRazonSocial}` : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        quickActions={quickActions}
        notFoundMessage="The invoice you are looking for does not exist or has been deleted."
        notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Emit Confirmation Modal */}
      {/* <DispatchOrderEmitModal
        isOpen={dispatchOrderModal.isEmitModalOpen}
        onClose={dispatchOrderModal.closeEmitModal}
        onConfirm={dispatchOrderModal.handleEmitWithConfirmation}
        dispatchOrder={dispatchOrderModal.dispatchOrderAEmitir}
        isEmitting={dispatchOrderModal.isEmitting}
      /> */}

      {/* Return Inventory Dialog */}
      {/* {factura && (
        <FacturasReturnDialog
          open={isReturnDialogOpen}
          onOpenChange={setIsReturnDialogOpen}
          factura={factura}
        />
      )} */}

      {/* Delete Confirmation Modal */}
      {factura?.FGFacturaDeSaldo && (
        <EntityDeleteModal
          isOpen={facturaModal.isDeleteModalOpen}
          onClose={facturaModal.closeDeleteModal}
          onConfirm={async () => {
            await facturaModal.handleDeleteWithConfirmation();
            router.push("/invoices");
          }}
          entity="invoice"
          entityName={
            facturaModal.facturaAEliminar
              ? `Invoice #${facturaModal.facturaAEliminar.number}`
              : ""
          }
          isDeleting={facturaModal.isDeleting}
        />
      )}
    </>
  );
}
