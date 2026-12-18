"use client";

import { useState } from "react";
import { useFactura } from "../hooks/useFacturas";
import { useFacturaModal } from "../hooks/useFacturasModal";
import { useDocumentsForDocument } from "@/features/documents/hooks/useDocuments";
import { facturaApi, facturaUtils } from "../services/factura-api";
import { ResendDocumentButton } from "@/components/shared/resend-document-button";
import { FacturasDocumentList } from "./FacturasDocumentList";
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
import {
  formatearFecha,
  formatearMoneda,
  getDaysFromDueDate,
} from "@/lib/utils";
import { EstadoFactura } from "../types/server-types";
import { getInvoiceStatusLabel } from "@/lib/invoice-status-labels";
import {
  usePaymentManager,
  useDebitNoteManager,
  useCreditNoteManager,
  useCreditNoteWithReturnManager,
  PaymentFormModal,
  DebitNoteFormModal,
  CreditNoteFormModal,
  CreditNoteWithReturnDialog,
} from "../mov-cxc";
import { useInvoiceVoid } from "../hooks/useInvoiceVoid";
import { useInvoiceUnvoid } from "../hooks/useInvoiceUnvoid";
import { InvoiceVoidModal } from "./InvoiceVoidModal";
import { InvoiceUnvoidModal } from "./InvoiceUnvoidModal";
import { MovCXCType } from "@/features/facturas/types/server-types";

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

  // Payment and Debit Note managers
  const paymentManager = usePaymentManager();
  const debitNoteManager = useDebitNoteManager();
  const creditNoteManager = useCreditNoteManager();
  const creditNoteWithReturnManager = useCreditNoteWithReturnManager();
  const invoiceVoid = useInvoiceVoid();
  const invoiceUnvoid = useInvoiceUnvoid();

  const isVoided = factura?.FGEstado === EstadoFactura.VOIDED;

  // State for return dialog
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);

  const { data: documentsData } = useDocumentsForDocument(
    "invoice",
    factura?.FGOrgSecuencia ?? 0,
    !!factura,
  );

  // Prepare information sections
  const dueDaysInfo = factura
    ? getDaysFromDueDate(factura.FGFechaVencimiento)
    : { days: null, isOverdue30: false };
  const isOverdue = factura?.FGEstado === EstadoFactura.OVERDUE;
  const showRedAmounts =
    !!factura && (isActive || isOverdue) && dueDaysInfo.isOverdue30;
  const hasAdjustments =
    !!factura &&
    Number(factura.FGValorTotalAjustado) !== Number(factura.FGValorTotalNeto);

  const sections: EntitySection[] = factura
    ? [
        {
          title: "Invoice Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Invoice Number",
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
              value: formatearFecha(factura.FGFechaCreado, {
                conTiempo: true,
              }),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Due Date",
              value: (
                <>
                  {formatearFecha(factura.FGFechaVencimiento, {
                    conTiempo: true,
                  })}
                  {isPaid ? (
                    " Paid"
                  ) : dueDaysInfo.days === null ? (
                    " —"
                  ) : dueDaysInfo.days < 0 ? (
                    <span className="text-blue-600">
                      {" "}
                      (- {Math.abs(dueDaysInfo.days)})
                    </span>
                  ) : (
                    <span className="text-red-600"> ({dueDaysInfo.days})</span>
                  )}
                </>
              ),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            ...(factura.FGFechaPago
              ? [
                  {
                    label: "Dispatch Date",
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
          title: "Invoice Items",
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
                  {factura.facturau
                    ?.filter((item) => Number(item.FUCantidad) > 0)
                    .map((item, index) => {
                      const subtotal =
                        Number(item.FUCantidad) *
                        Number(item.FUVrUnitario || 0);
                      const descuento =
                        subtotal * (Number(item.FUDescuento) / 100);
                      const subtotalConDescuento = subtotal - descuento;
                      const iva = Number(item.FUDetalle);
                      const total = subtotalConDescuento + iva;

                      return (
                        <TableRow key={index}>
                          <TableCell>
                            {item.dispatchAsInvcaruni?.CKDescripcion ||
                              item.invcaruni?.CKDescripcion ||
                              "N/A"}
                            {item.invcaruni?.origenPais?.nombre && (
                              <div className="text-xs text-muted-foreground">
                                Origin: {item.invcaruni.origenPais.nombre}
                              </div>
                            )}
                            {item.dispatchAsInvcaruni && (
                              <div className="text-xs font-medium text-amber-600">
                                Real product:{" "}
                                {item.invcaruni?.CKDescripcion || "N/A"}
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
                            {item.FUTieneImpuesto
                              ? formatearMoneda(iva)
                              : "N/A"}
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
                      {formatearMoneda(factura.FGValorTotalBruto)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Total Discounts:
                    </span>
                    <span className="font-medium">
                      - {formatearMoneda(factura.FGTotalDescuento)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IVA:</span>
                    <span className="font-medium">
                      {formatearMoneda(factura.FGTotalIVA)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Total:</span>
                    <span
                      className={
                        hasAdjustments
                          ? "font-medium"
                          : showRedAmounts
                            ? "font-bold text-lg text-red-600"
                            : "font-bold text-lg"
                      }
                    >
                      {formatearMoneda(factura.FGValorTotalNeto)}
                    </span>
                  </div>
                  {hasAdjustments && (
                    <div className="flex justify-between">
                      <span className="font-semibold">Adjusted Total:</span>
                      <span
                        className={
                          showRedAmounts
                            ? "font-bold text-lg text-red-600"
                            : "font-bold text-lg"
                        }
                      >
                        {formatearMoneda(factura.FGValorTotalAjustado)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ),
        },
        ...(factura.facturau &&
        factura.facturau.some((item) => Number(item.FUCantidad) < 0)
          ? [
              {
                title: "Returned Items",
                icon: <RotateCcw className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="mt-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Document #</TableHead>
                          <TableHead>Product</TableHead>
                          <TableHead>Lot #</TableHead>
                          <TableHead>Package list #</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Unit Price</TableHead>
                          <TableHead>Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {factura.facturau
                          ?.filter((item) => Number(item.FUCantidad) < 0)
                          .map((item, index) => {
                            const cantidad = Math.abs(Number(item.FUCantidad));

                            const movCXC = factura.movCXC?.find(
                              (mov) => mov.MCId === item.FUMovCXCId,
                            );

                            return (
                              <TableRow key={index}>
                                <TableCell>{movCXC?.MCNroDocumento}</TableCell>
                                <TableCell>
                                  {item.invcaruni?.CKDescripcion || "N/A"}
                                  {item.invcaruni?.origenPais?.nombre && (
                                    <div className="text-xs text-muted-foreground">
                                      Origin: {item.invcaruni.origenPais.nombre}
                                    </div>
                                  )}
                                </TableCell>
                                <TableCell>{item.FULote}</TableCell>
                                <TableCell>{item.FULoteNroDocumento}</TableCell>
                                <TableCell className="text-red-600">
                                  -{cantidad}
                                </TableCell>
                                <TableCell>
                                  {formatearMoneda(
                                    Number(item.FUVrUnitario || 0),
                                  )}
                                </TableCell>

                                <TableCell className="font-medium text-red-600">
                                  {formatearMoneda(item.FUVrNeto)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                      </TableBody>
                    </Table>
                  </div>
                ),
              },
            ]
          : []),
        ...(factura.movCXC && factura.movCXC.length > 0
          ? [
              {
                title: "Payments, Debit Notes, and Credit Notes",
                icon: <DollarSign className="h-5 w-5" />,
                fields: [],
                customContent: (() => {
                  const payments = factura.movCXC.filter(
                    (mov) => mov.MCMovementType === MovCXCType.PAYMENT,
                  );
                  const debitNotes = factura.movCXC.filter(
                    (mov) => mov.MCMovementType === MovCXCType.DEBIT_NOTE,
                  );
                  const creditNotes = factura.movCXC.filter(
                    (mov) =>
                      mov.MCMovementType === MovCXCType.CREDIT_NOTE ||
                      mov.MCMovementType === MovCXCType.CREDIT_NOTE_WITH_RETURN,
                  );

                  const totalPayments = payments.reduce(
                    (sum, p) => sum + Number(p.MCValor),
                    0,
                  );
                  const totalDebitNotes = debitNotes.reduce(
                    (sum, d) => sum + Number(d.MCValor),
                    0,
                  );
                  const totalCreditNotes = creditNotes.reduce(
                    (sum, c) => sum + Number(c.MCValor),
                    0,
                  );

                  return (
                    <div className="mt-4 space-y-6">
                      {/* Payments Table */}
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Payments</h4>
                        {payments.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Document #</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Payment Type</TableHead>
                                <TableHead>Amount</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {payments.map((payment) => (
                                <TableRow key={payment.MCId}>
                                  <TableCell>
                                    {payment.MCFecha
                                      ? formatearFecha(payment.MCFecha, {
                                          conTiempo: true,
                                        })
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {payment.MCNroDocumento}
                                  </TableCell>
                                  <TableCell>
                                    <div className="space-y-1">
                                      <div>{payment.MCDescripcion}</div>
                                      {/* Payment Details */}
                                      {payment.walletPayment && (
                                        <div className="text-xs text-muted-foreground space-y-0.5">
                                          <div>
                                            Bank:{" "}
                                            {payment.walletPayment.bank
                                              ?.BNombre ?? "—"}
                                          </div>
                                          <div>
                                            Wallet:{" "}
                                            {
                                              payment.walletPayment
                                                .WPNombreWallet
                                            }
                                          </div>
                                          <div>
                                            Phone/Key:{" "}
                                            {
                                              payment.walletPayment
                                                .WPTelefonoOClave
                                            }
                                          </div>
                                        </div>
                                      )}
                                      {payment.creditCardPayment && (
                                        <div className="text-xs text-muted-foreground space-y-0.5">
                                          <div>
                                            Bank:{" "}
                                            {payment.creditCardPayment.bank
                                              ?.BNombre ?? "—"}
                                          </div>
                                          <div>
                                            Brand:{" "}
                                            {payment.creditCardPayment.CCPMarca}
                                          </div>
                                          <div>
                                            Card ending in: ••••{" "}
                                            {
                                              payment.creditCardPayment
                                                .CCPUltimos4Digitos
                                            }
                                          </div>
                                        </div>
                                      )}
                                      {payment.transferPayment && (
                                        <div className="text-xs text-muted-foreground space-y-0.5">
                                          <div>
                                            Bank:{" "}
                                            {payment.transferPayment.bank
                                              ?.BNombre ?? "—"}
                                          </div>

                                          <div>
                                            Account:{" "}
                                            {
                                              payment.transferPayment
                                                .TPTipoCuenta
                                            }{" "}
                                            ••••
                                            {payment.transferPayment.TPNumeroCuenta.slice(
                                              -4,
                                            )}
                                          </div>
                                        </div>
                                      )}
                                      {payment.checkPayment && (
                                        <div className="text-xs text-muted-foreground space-y-0.5">
                                          <div>
                                            Bank:{" "}
                                            {payment.checkPayment.bank
                                              ?.BNombre ?? "—"}
                                          </div>
                                          <div>
                                            Check #:{" "}
                                            {
                                              payment.checkPayment
                                                .CHPNumeroCheque
                                            }
                                          </div>
                                          <div>
                                            Date:{" "}
                                            {payment.checkPayment.CHPFechaCheque
                                              ? formatearFecha(
                                                  payment.checkPayment
                                                    .CHPFechaCheque,
                                                  { conTiempo: true },
                                                )
                                              : "N/A"}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {facturaUtils.obtenerTipoPagoLabel(
                                      payment.MCTipoPago,
                                    )}
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {formatearMoneda(Number(payment.MCValor))}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No payments recorded
                          </p>
                        )}
                      </div>

                      {/* Debit Notes Table */}
                      <div>
                        <h4 className="text-sm font-semibold mb-2">
                          Debit Notes
                        </h4>
                        {debitNotes.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Document #</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Payment Type</TableHead>
                                <TableHead>Amount</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {debitNotes.map((debitNote) => (
                                <TableRow key={debitNote.MCId}>
                                  <TableCell>
                                    {debitNote.MCFecha
                                      ? formatearFecha(debitNote.MCFecha, {
                                          conTiempo: true,
                                        })
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {debitNote.MCNroDocumento}
                                  </TableCell>
                                  <TableCell>
                                    {debitNote.MCDescripcion}
                                  </TableCell>
                                  <TableCell>
                                    {facturaUtils.obtenerTipoPagoLabel(
                                      debitNote.MCTipoPago,
                                    )}
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {formatearMoneda(Number(debitNote.MCValor))}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No debit notes recorded
                          </p>
                        )}
                      </div>

                      {/* Credit Notes Table */}
                      <div>
                        <h4 className="text-sm font-semibold mb-2">
                          Credit Notes
                        </h4>
                        {creditNotes.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Document #</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {creditNotes.map((creditNote) => (
                                <TableRow key={creditNote.MCId}>
                                  <TableCell>
                                    {creditNote.MCFecha
                                      ? formatearFecha(creditNote.MCFecha, {
                                          conTiempo: true,
                                        })
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    {creditNote.MCNroDocumento}
                                  </TableCell>
                                  <TableCell>
                                    {creditNote.MCDescripcion}
                                  </TableCell>
                                  <TableCell>
                                    {creditNote.MCMovementType ===
                                    MovCXCType.CREDIT_NOTE_WITH_RETURN
                                      ? "With Return"
                                      : "Simple"}
                                  </TableCell>
                                  <TableCell className="font-medium text-red-600">
                                    -
                                    {formatearMoneda(
                                      Number(creditNote.MCValor),
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No credit notes recorded
                          </p>
                        )}
                      </div>

                      {/* Summary Section */}
                      <div className="mt-4 flex justify-end">
                        <div className="w-64 space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              Invoice Total:
                            </span>
                            <span
                              className={
                                showRedAmounts
                                  ? "font-medium text-red-600"
                                  : "font-medium"
                              }
                            >
                              {formatearMoneda(factura.FGValorTotalNeto)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              Total Credit Notes:
                            </span>
                            <span className="font-medium text-red-600">
                              - {formatearMoneda(totalCreditNotes)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              Total Debit Notes:
                            </span>
                            <span className="font-medium text-green-600">
                              + {formatearMoneda(totalDebitNotes)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="font-semibold">
                              Adjusted Total:
                            </span>
                            <span className="font-semibold">
                              {formatearMoneda(factura.FGValorTotalAjustado)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              Total Payments:
                            </span>
                            <span className="font-medium text-red-600">
                              - {formatearMoneda(totalPayments)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="font-semibold">
                              Current Balance:
                            </span>
                            <span
                              className={
                                showRedAmounts
                                  ? "font-bold text-lg text-red-600"
                                  : "font-bold text-lg"
                              }
                            >
                              {formatearMoneda(factura.FGSaldo)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })(),
              },
            ]
          : []),
        ...(factura
          ? [
              {
                title: "Invoice Documents",
                icon: <FileText className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="mt-4">
                    <FacturasDocumentList
                      documents={documentsData?.documents ?? []}
                    />
                  </div>
                ),
              },
            ]
          : []),
      ]
    : [];

  // Prepare quick actions
  const baseActions: EntityAction[] = factura ? [] : [];

  const transactionActions: EntityAction[] =
    factura && !isPaid && !isVoided
      ? [
          {
            label: "Add Payment",
            icon: <DollarSign className="h-6 w-6" />,
            onClick: () => {
              paymentManager.open(
                factura.FGId,
                new Date(factura.FGFechaCreado),
                factura.FGPago,
              );
            },
            variant: "outline" as const,
          },
          {
            label: "Debit Note",
            icon: <FileText className="h-6 w-6" />,
            onClick: () => {
              debitNoteManager.open(
                factura.FGId,
                new Date(factura.FGFechaCreado),
              );
            },
            variant: "outline" as const,
          },
          {
            label: "Credit Note",
            icon: <FileText className="h-6 w-6" />,
            onClick: () => {
              creditNoteManager.open(
                factura.FGId,
                new Date(factura.FGFechaCreado),
              );
            },
            variant: "outline" as const,
          },
          // TODO: make it work
          // ...(factura.FGFacturaDeSaldo
          //   ? []
          //   : [
          //       {
          //         label: "Return Inventory",
          //         icon: <RotateCcw className="h-6 w-6" />,
          //         onClick: () => {
          //           creditNoteWithReturnManager.open(
          //             factura.FGId,
          //             new Date(factura.FGFechaCreado),
          //           );
          //         },
          //         variant: "outline" as const,
          //       },
          //     ]),
        ]
      : [];

  const voidActions: EntityAction[] =
    factura && !isVoided && !isPaid
      ? [
          {
            label: "Void Invoice",
            icon: <XCircle className="h-6 w-6" />,
            onClick: () =>
              invoiceVoid.openModal({
                id: factura.FGId,
                number: factura.FGNro,
                fromDispatchOrder: !factura.FGFacturaDeSaldo,
              }),
            variant: "destructive" as const,
          },
        ]
      : [];

  const unvoidActions: EntityAction[] =
    factura && isVoided && factura.FGFacturaDeSaldo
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
      : [];

  const resendActions: EntityAction[] = factura
    ? [
        {
          label: "Resend by email",
          icon: null,
          onClick: () => {},
          customRender: (
            <ResendDocumentButton
              documentLabel="invoice"
              defaultEmails={[factura.FGCorreo1, factura.FGCorreo2]}
              onSend={(emails, internalCopies) =>
                facturaApi.resendInvoice(
                  factura.FGOrgSecuencia,
                  emails,
                  internalCopies,
                )
              }
            />
          ),
        },
      ]
    : [];

  const quickActions: EntityAction[] = [
    ...baseActions,
    ...resendActions,
    ...voidActions,
    ...unvoidActions,
    ...transactionActions,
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
        onBack={() => router.push("/invoices")}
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

      {/* Payment Modal */}
      <PaymentFormModal
        isOpen={paymentManager.isOpen}
        onClose={paymentManager.close}
        form={paymentManager.form}
        onSubmit={paymentManager.onSubmit}
        isLoading={paymentManager.isMutating}
        invoiceCreatedAt={paymentManager.invoiceCreatedAt}
      />

      {/* Debit Note Modal */}
      <DebitNoteFormModal
        isOpen={debitNoteManager.isOpen}
        onClose={debitNoteManager.close}
        form={debitNoteManager.form}
        onSubmit={debitNoteManager.onSubmit}
        isLoading={debitNoteManager.isMutating}
        invoiceCreatedAt={debitNoteManager.invoiceCreatedAt}
      />

      {/* Credit Note Modal */}
      <CreditNoteFormModal
        isOpen={creditNoteManager.isOpen}
        onClose={creditNoteManager.close}
        form={creditNoteManager.form}
        onSubmit={creditNoteManager.onSubmit}
        isLoading={creditNoteManager.isMutating}
        invoiceCreatedAt={creditNoteManager.invoiceCreatedAt}
      />

      {/* Credit Note with Return Dialog */}
      <CreditNoteWithReturnDialog
        open={creditNoteWithReturnManager.isOpen}
        onOpenChange={creditNoteWithReturnManager.close}
        facturaId={creditNoteWithReturnManager.facturaId || 0}
        form={creditNoteWithReturnManager.form}
        onSubmit={creditNoteWithReturnManager.onSubmit}
        isLoading={creditNoteWithReturnManager.isMutating}
        invoiceCreatedAt={creditNoteWithReturnManager.invoiceCreatedAt}
      />

      <InvoiceVoidModal
        isOpen={invoiceVoid.isModalOpen}
        returnsInventory={invoiceVoid.selectedInvoice?.fromDispatchOrder ?? false}
        onClose={invoiceVoid.closeModal}
        onConfirm={invoiceVoid.handleConfirm}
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
