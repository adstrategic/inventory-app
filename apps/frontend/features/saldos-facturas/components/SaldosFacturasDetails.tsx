"use client";

import { useState } from "react";
import { useSaldosFactura } from "../hooks/useSaldosFacturas";
import { useFacturaModal } from "../hooks/useSaldosFacturasModal";
import { facturaUtils } from "../services/saldos-factura-api";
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
  XCircle,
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
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import { useInvoiceVoid } from "@/features/facturas/hooks/useInvoiceVoid";
import { useInvoiceUnvoid } from "@/features/facturas/hooks/useInvoiceUnvoid";
import { InvoiceVoidModal } from "@/features/facturas/components/InvoiceVoidModal";
import { InvoiceUnvoidModal } from "@/features/facturas/components/InvoiceUnvoidModal";

interface SaldosFacturasDetailsProps {
  facturaSequence: string;
}

export function SaldosFacturasDetails({
  facturaSequence,
}: SaldosFacturasDetailsProps) {
  const {
    data: factura,
    isLoading,
    error,
  } = useSaldosFactura(parseInt(facturaSequence));

  // Hook for page actions
  const facturaModal = useFacturaModal();
  const invoiceVoid = useInvoiceVoid();
  const invoiceUnvoid = useInvoiceUnvoid();
  const router = useRouter();
  const isPaid = factura?.FGEstado === EstadoFactura.PAID;
  const isVoided = factura?.FGEstado === EstadoFactura.VOIDED;
  const hasCXC = (factura?.movCXC?.length ?? 0) > 0;
  const canDelete = !isVoided && !isPaid && !hasCXC;
  const canVoid = !isVoided && !isPaid;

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
          title: "Balance Invoice Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Balance Invoice Number",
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
              value: getInvoiceStatusLabel(factura.FGEstado),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Created Date",
              value: formatearFecha(factura.FGFechaCreado, { conTiempo: true }),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(factura.FGFechaPago
              ? [
                  {
                    label: "Payment Date",
                    value: formatearFecha(factura.FGFechaPago, {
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
              value: formatearFecha(factura.FGFechaVencimiento, {
                conTiempo: true,
              }),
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
          title: "Balance ",
          icon: <FileText className="h-5 w-5" />,
          fields: [],
          customContent: (
            <div className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Balance Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Balance</TableHead>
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
                          {item.invcaruni?.origenPais?.nombre && (
                            <div className="text-xs text-muted-foreground">
                              Origin: {item.invcaruni.origenPais.nombre}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{item.FUCantidad}</TableCell>

                        <TableCell>
                          {formatearMoneda(Number(item.FUVrUnitario || 0))}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total:</span>
                    <span className="font-medium">
                      {formatearMoneda(factura.FGValorTotalBruto)}
                    </span>
                  </div>
                  {Number(factura.FGValorTotalAjustado) !==
                    Number(factura.FGValorTotalNeto) && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Adjusted Total:
                      </span>
                      <span className="font-medium">
                        {formatearMoneda(factura.FGValorTotalAjustado)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Balance:</span>
                    <span className="font-bold text-lg">
                      {formatearMoneda(factura.FGSaldo)}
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

  const quickActions: EntityAction[] = factura
    ? [
        ...(canDelete
          ? [
              {
                label: "Delete",
                icon: <Trash2 className="h-6 w-6" />,
                onClick: () =>
                  facturaModal.openDeleteModal({
                    sequence: factura.FGOrgSecuencia,
                    number: factura.FGNro,
                  }),
                variant: "destructive" as const,
              },
            ]
          : []),
        ...(canVoid
          ? [
              {
                label: "Void Invoice",
                icon: <XCircle className="h-6 w-6" />,
                onClick: () =>
                  invoiceVoid.openModal({
                    id: factura.FGId,
                    number: factura.FGNro,
                  }),
                variant: "destructive" as const,
              },
            ]
          : []),
        ...(isVoided
          ? [
              {
                label: "Unvoid Invoice",
                icon: <RotateCcw className="h-6 w-6" />,
                onClick: () =>
                  invoiceUnvoid.openModal({
                    id: factura.FGId,
                    number: factura.FGNro,
                  }),
                variant: "outline" as const,
              },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <EntityDetails
        title={
          factura
            ? `Balance Invoice #${factura.FGNro}`
            : "Balance Invoice Details"
        }
        subtitle={
          factura?.cltemae ? `Client: ${factura.cltemae.CRazonSocial}` : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        quickActions={quickActions}
        notFoundMessage="The invoice you are looking for does not exist or has been deleted."
        notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
        onBack={() => router.push("/balance-invoices")}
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
      {factura?.FGFacturaDeSaldo && canDelete && (
        <EntityDeleteModal
          isOpen={facturaModal.isDeleteModalOpen}
          onClose={facturaModal.closeDeleteModal}
          onConfirm={async () => {
            await facturaModal.handleDeleteWithConfirmation();
            router.push("/balance-invoices");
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

      <InvoiceVoidModal
        isOpen={invoiceVoid.isModalOpen}
        onClose={invoiceVoid.closeModal}
        onConfirm={async (razonVoid) => {
          await invoiceVoid.handleConfirm(razonVoid);
          router.push("/balance-invoices");
        }}
        invoiceNumber={invoiceVoid.selectedInvoice?.number ?? null}
        isVoiding={invoiceVoid.isVoiding}
      />

      <InvoiceUnvoidModal
        isOpen={invoiceUnvoid.isModalOpen}
        onClose={invoiceUnvoid.closeModal}
        onConfirm={invoiceUnvoid.handleConfirm}
        invoiceNumber={invoiceUnvoid.selectedInvoice?.number ?? null}
        isUnvoiding={invoiceUnvoid.isUnvoiding}
      />
    </>
  );
}
