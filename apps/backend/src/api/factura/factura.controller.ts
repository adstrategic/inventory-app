import type { Request, Response } from "express";
import * as service from "./factura.service.js";
import * as documentService from "../documents/documents.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  crearFacturaSchema,
  listFacturasSchema,
  getFacturaBySecuenciaSchema,
  sendStatementSchema,
  getStatementPdfSchema,
  registrarPagoSchema,
  registrarNotaDebitoSchema,
  registrarNotaCreditoSchema,
  registrarNotaCreditoConDevolucionSchema,
  getFacturaByIdSchema,
  voidFacturaSchema,
  unvoidFacturaSchema,
} from "./factura.validator.js";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";
import { generateFacturaPDF } from "./pdf/factura-pdf.service.js";
import { generateStatementPDF } from "./pdf/statement-pdf.service.js";
import { emailStatementQueue } from "../../queue/queues.js";
import { resendDocumentBodySchema } from "../../utils/resend-document.validator.js";
import {
  assertEmailDelivered,
  sendInvoiceEmailBatch,
} from "../../utils/email.service.js";
import { EntityNotFoundError } from "../../errors/EntityErrors.js";

/**
 * Handler para listar facturas con paginación y filtros
 */
export const listFacturasHandler = async (
  req: TypedRequest<any, typeof listFacturasSchema, any>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  const {
    page = 1,
    search,
    estado,
    clienteId,
    vendedorId,
    dateFrom,
    dateTo,
  } = req.query;

  const limit = 10;

  const { facturas, total } = await service.listFacturas({
    page,
    limit,
    search,
    estado,
    clienteId,
    vendedorId,
    dateFrom,
    dateTo,
    organizationId,
  });

  res.status(200).json({
    data: facturas,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

/**
 * Handler para obtener una factura por su secuencia
 */
export const getFacturaBySecuenciaHandler = async (
  req: TypedRequest<typeof getFacturaBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;

  const factura = await service.getFacturaBySecuencia(
    secuencia,
    organizationId,
  );

  if (!factura) {
    return res.status(404).json({ message: "Invoice not found." });
  }

  res.status(200).json(factura);
};

/**
 * Handler para crear una nueva factura
 */
export const createFacturaHandler = async (
  req: TypedRequest<any, any, typeof crearFacturaSchema>,
  res: Response,
) => {
  const { usuario } = getContext(req);
  const data = req.body;

  const factura = await service.createFactura(data, usuario);

  res.status(200).json(factura);
};

/**
 * Handler para obtener URL firmada para descargar un documento
 */
export const getDocumentDownloadUrlHandler = async (
  req: TypedRequest<typeof getDocumentByIdSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { documentId } = req.params;

  const result = await documentService.getDocumentSignedUrl(
    documentId,
    organizationId,
    false,
  );

  res.status(200).json(result);
};

/**
 * Handler para eliminar un documento
 */
export const deleteDocumentHandler = async (
  req: TypedRequest<typeof getDocumentByIdSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { documentId } = req.params;

  await documentService.deleteDocument(documentId, organizationId);

  res.status(200).json({ message: "Document deleted successfully" });
};

/**
 * Handler para registrar un pago en una factura
 */
export const registrarPagoHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof registrarPagoSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarPago(id, data, organizationId, usuario);

  res.status(200).json(result);
};

/**
 * Handler para void una factura
 */
export const voidFacturaHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof voidFacturaSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario, mes, ano } = getContext(req);
  const { id } = req.params;

  const factura = await service.voidFactura(id, organizationId, usuario, {
    mes,
    ano,
  });

  res.status(200).json(factura);
};

/**
 * Handler para unvoid una factura
 */
export const unvoidFacturaHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof unvoidFacturaSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;

  const factura = await service.unvoidFactura(id, organizationId, usuario);

  res.status(200).json(factura);
};

/**
 * Handler para registrar una nota débito en una factura
 */
export const registrarNotaDebitoHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof registrarNotaDebitoSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaDebito(
    id,
    data,
    organizationId,
    usuario,
  );

  res.status(200).json(result);
};

/**
 * Handler para registrar una nota crédito simple en una factura
 */
export const registrarNotaCreditoHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof registrarNotaCreditoSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaCredito(
    id,
    data,
    organizationId,
    usuario,
  );

  res.status(200).json(result);
};

/**
 * Handler para obtener items disponibles para devolución de una factura
 */
export const obtenerItemsFacturaParaDevolucionHandler = async (
  req: TypedRequest<typeof getFacturaByIdSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { id } = req.params;

  const result = await service.obtenerItemsFacturaParaDevolucion(
    id,
    organizationId,
  );

  res.status(200).json(result);
};

/**
 * Handler para registrar una nota crédito con devolución de inventario
 */
export const registrarNotaCreditoConDevolucionHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof registrarNotaCreditoConDevolucionSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaCreditoConDevolucion(
    id,
    data,
    organizationId,
    usuario,
  );

  res.status(200).json(result);
};

/**
 * Handler para obtener movimientos CXC de una factura
 */
export const getMovimientosCXCHandler = async (
  req: TypedRequest<typeof getFacturaByIdSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { id } = req.params;

  const result = await service.getMovimientosCXC(id, organizationId);

  res.status(200).json(result);
};

/**
 * Handler para generar y descargar PDF de una factura
 */
export const generatePDFHandler = async (
  req: TypedRequest<typeof getFacturaBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    // Generate PDF
    const pdfBuffer = await generateFacturaPDF(secuencia, organizationId);

    // Get invoice for filename
    const factura = await service.getFacturaBySecuencia(
      secuencia,
      organizationId,
    );

    if (!factura) {
      return res.status(404).json({ message: "Invoice not found." });
    }

    // Set response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-${factura.FGNro}.pdf"`,
    );
    res.setHeader("Content-Length", pdfBuffer.length.toString());

    // Send PDF buffer
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error("Error generating PDF:", error);
    res.status(400).json({
      message: error.message || "Error generating PDF",
    });
  }
};

/**
 * Handler para obtener IDs de clientes elegibles para statement:
 * saldo pendiente y al menos una factura en estado OVERDUE.
 */
export const getClientsWithOutstandingBalanceHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const clienteIds =
    await service.getClienteIdsWithOutstandingBalanceAndOverdue(organizationId);
  res.status(200).json({ clienteIds });
};

/**
 * Handler para descargar PDF de statement de un cliente
 */
export const downloadStatementPDFHandler = async (
  req: TypedRequest<any, typeof getStatementPdfSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { clienteId } = req.query as { clienteId: number };

    const { rows, clientName } = await service.getStatementData(
      clienteId,
      organizationId,
    );

    if (rows.length === 0) {
      return res.status(400).json({
        message: "No invoices with balance found for this client.",
      });
    }

    const pdfBuffer = await generateStatementPDF(clienteId, organizationId);
    const safeName = clientName.replace(/[^a-zA-Z0-9]/g, "-");
    const filename = `statement-${safeName}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length.toString());
    res.send(pdfBuffer);
  } catch (error: unknown) {
    console.error("Error generating statement PDF:", error);
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Error generating statement PDF",
    });
  }
};

/**
 * Queues a statement email for any client in the organization.
 * Clients with no open invoices receive a zero-balance statement.
 */
export const sendStatementHandler = async (
  req: TypedRequest<any, any, typeof sendStatementSchema>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { clienteId, email } = req.body;

  await service.getStatementData(clienteId, organizationId);

  // Enqueue is awaited here so a Redis failure surfaces as a 500, not a silent drop.
  await emailStatementQueue.add("send-statement", {
    clienteId,
    organizationId,
    email,
  });

  return res.status(202).json({ message: "Statement queued for delivery." });
};

/**
 * Handler para reenviar el PDF de una factura a un correo elegido por el usuario
 */
export const resendInvoiceEmailHandler = async (
  req: TypedRequest<
    typeof getFacturaBySecuenciaSchema,
    any,
    typeof resendDocumentBodySchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const { emails, internalCopies } = req.body;

  const factura = await service.getFacturaBySecuencia(secuencia, organizationId);
  if (!factura) {
    throw new EntityNotFoundError("Invoice not found");
  }

  const pdfBuffer = await generateFacturaPDF(secuencia, organizationId);
  const result = await sendInvoiceEmailBatch(
    emails,
    factura.FGNro,
    factura.cltemae?.CRazonSocial?.trim() ||
      factura.cltemae?.CNombreCliente ||
      "Valued Customer",
    pdfBuffer,
    { internalCopies },
  );
  assertEmailDelivered(result, emails);

  return res
    .status(200)
    .json({ message: `Invoice sent to ${emails.join(", ")}.` });
};
