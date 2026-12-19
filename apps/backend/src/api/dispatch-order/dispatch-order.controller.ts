import { z } from "zod";
import { emailRecipientsSchema } from "../../utils/resend-document.validator.js";
import type { Response } from "express";
import * as service from "./dispatch-order.service.js";
import * as documentService from "../documents/documents.service.js";
import { DocumentType } from "../../generated/prisma/client.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  actualizarDispatchOrderSchema,
  emitirDispatchOrderSchema,
  listDispatchOrdersSchema,
  getDispatchOrderByIdSchema,
  getDispatchOrderBySecuenciaSchema,
  dispatchOrderPdfQuerySchema,
  crearDispatchOrderHeaderSchema,
  agregarDispatchOrderItemSchema,
  actualizarDispatchOrderItemSchema,
  getDispatchOrderItemByIdSchema,
  actualizarCantidadDevueltaSchema,
  getItemsDisponiblesDevolucionSchema,
  crearDevolucionesSchema,
  anularDispatchOrderSchema,
} from "./dispatch-order.validator.js";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";
import { generateDispatchOrderPDF } from "./pdf/dispatch-order-pdf.service.js";
import { resendDocumentBodySchema } from "../../utils/resend-document.validator.js";
import {
  assertEmailDelivered,
  sendDispatchOrderIssuedClientEmailBatch,
} from "../../utils/email.service.js";
import { prisma } from "../../core/db.js";
import { EstadoDispatchOrder } from "../../generated/prisma/client.js";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors.js";

/**
 * Maps known error messages to field-specific errors for frontend display
 */
function mapErrorToFieldError(
  errorMessage: string,
): { field: string; message: string } | null {
  // Insufficient stock errors
  if (
    errorMessage.includes("Insufficient stock") ||
    errorMessage.includes("Not enough stock")
  ) {
    return { field: "DOUCantidad", message: errorMessage };
  }

  // Discount exceeds limit
  if (errorMessage.includes("Discount") && errorMessage.includes("exceeds")) {
    return { field: "DOUDescuento", message: errorMessage };
  }

  // Dispatch-as substitution product
  if (errorMessage.includes("Dispatch-as product")) {
    return { field: "DOUDispatchAsInvcaruniId", message: errorMessage };
  }

  // Duplicate product+lot
  if (
    errorMessage.includes("already used") ||
    errorMessage.includes("duplicate") ||
    errorMessage.includes("already exists")
  ) {
    return { field: "DOULote", message: errorMessage };
  }

  // Lot not found
  if (errorMessage.includes("Lot") && errorMessage.includes("not found")) {
    return { field: "DOULote", message: errorMessage };
  }

  return null;
}

/**
 * Handler para listar facturas con paginación y filtros
 */
export const listDispatchOrdersHandler = async (
  req: TypedRequest<any, typeof listDispatchOrdersSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const {
      page = 1,
      search,
      estado,
      clienteId,
      vendedorId,
      fechaDesde,
      fechaHasta,
    } = req.query;
    const limit = 10;

    const { dispatchOrders, total } = await service.listDispatchOrders({
      page,
      limit,
      search,
      estado,
      clienteId,
      vendedorId,
      fechaDesde,
      fechaHasta,
      organizationId,
    });

    res.status(200).json({
      data: dispatchOrders,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Error listing invoices:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para obtener una factura por su secuencia
 */
export const getDispatchOrderBySecuenciaHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const factura = await service.getDispatchOrderBySecuencia(
      secuencia,
      organizationId,
    );

    if (!factura) {
      return res.status(404).json({ message: "Invoice not found." });
    }

    res.status(200).json(factura);
  } catch (error: any) {
    console.error("Error getting invoice:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para actualizar una factura en estado DRAFT
 * NOTA: Esta función está deshabilitada. Usar los endpoints de items individuales en su lugar.
 */
export const updateDispatchOrderHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderByIdSchema,
    any,
    typeof actualizarDispatchOrderSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const factura = await service.updateDispatchOrder(id, data, organizationId);

    res.status(200).json({
      message: "Invoice updated successfully",
      factura,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.message || "Error updating invoice",
    });
  }
};

/**
 * Handler para emitir una factura (DRAFT -> EMITTED)
 */
export const emitDispatchOrderHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderByIdSchema,
    any,
    typeof emitirDispatchOrderSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const { id } = req.params;
    const { emails: rawEmails, sendEmail: rawSendEmail, ...data } =
      req.body ?? {};
    const emails = emailRecipientsSchema.optional().parse(rawEmails);
    const sendEmail = z.boolean().optional().parse(rawSendEmail) ?? true;

    const factura = await service.emitInvoice(
      id,
      organizationId,
      data,
      mes,
      ano,
      emails,
      sendEmail,
    );

    res.status(200).json({
      message: "Invoice emitted successfully",
      factura,
    });
  } catch (error: any) {
    console.error("Error emitting invoice:", error);
    res.status(400).json({
      message: error.message || "Error emitting invoice",
    });
  }
};

/**
 * Handler para despachar una dispatch order (EMITTED -> DISPATCHED)
 * El documento firmado es opcional (skipSignedDocument=true) y se puede subir despues
 */
export const dispatchOrderHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { secuencia } = req.params;
    const files = req.files as Express.Multer.File[];

    // multipart/form-data sends booleans as strings
    const skipSignedDocument =
      (req.body as any)?.skipSignedDocument === "true";

    if ((!files || files.length === 0) && !skipSignedDocument) {
      return res.status(400).json({
        message:
          "Upload the signed document, or choose to continue without it",
      });
    }

    const result = await service.dispatchOrder(
      secuencia,
      files,
      organizationId,
      usuario,
      mes,
      ano,
    );

    res.status(200).json({
      message: "Dispatch order dispatched successfully",
      dispatchOrder: result.dispatchOrder,
      documents: result.documents,
    });
  } catch (error: any) {
    console.error("Error dispatching order:", error);
    res.status(400).json({
      message: error.message || "Error dispatching order",
    });
  }
};

/**
 * Uploads the signed document of an order that is already DISPATCHED or INVOICED.
 */
export const uploadSignedDocumentHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;
    const files = req.files as Express.Multer.File[];

    const documents = await service.uploadSignedDocument(
      secuencia,
      files,
      organizationId,
      usuario,
    );

    res.status(200).json({
      message: "Signed document uploaded successfully",
      documents,
    });
  } catch (error: any) {
    console.error("Error uploading signed document:", error);
    res.status(400).json({
      message: error.message || "Error uploading signed document",
    });
  }
};

/**
 * Regenerates emitted dispatch PDF, replaces S3 auto PDF, emails warehouse managers
 * and the client (recipients from the dialog, or DOGCorreo1/2 as fallback).
 */
export const regenerateEmittedDispatchOrderPdfHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { secuencia } = req.params;
    const emails = emailRecipientsSchema.optional().parse(req.body?.emails);
    const sendEmail =
      z.boolean().optional().parse(req.body?.sendEmail) ?? true;

    const dispatchOrder = await service.regenerateEmittedDispatchOrderPdf(
      secuencia,
      organizationId,
      usuario,
      { mes, ano },
      emails,
      sendEmail,
    );

    res.status(200).json({
      message: "Dispatch order PDF regenerated and warehouse notified.",
      dispatchOrder,
    });
  } catch (error: any) {
    console.error("Error regenerating dispatch order PDF:", error);
    res.status(400).json({
      message: error.message || "Error regenerating dispatch order PDF",
    });
  }
};

/**
 * Handler para listar documentos de una dispatch order
 */
export const listDispatchOrderDocumentsHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    // First get the dispatch order to get its internal ID
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      secuencia,
      organizationId,
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found." });
    }

    const documents = await documentService.listDocumentsForDocument(
      DocumentType.DISPATCH_ORDER,
      dispatchOrder.DOGId,
      organizationId,
    );

    res.status(200).json({ documents });
  } catch (error: any) {
    console.error("Error listing documents:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para obtener URL firmada para descargar un documento
 */
export const getDocumentDownloadUrlHandler = async (
  req: TypedRequest<typeof getDocumentByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { documentId } = req.params;

    const result = await documentService.getDocumentSignedUrl(
      documentId,
      organizationId,
      false,
    );

    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error getting document URL:", error);
    res.status(400).json({
      message: error.message || "Error getting document URL",
    });
  }
};

/**
 * Handler para eliminar un documento
 */
export const deleteDocumentHandler = async (
  req: TypedRequest<typeof getDocumentByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { documentId } = req.params;

    await documentService.deleteDocument(documentId, organizationId);

    res.status(200).json({ message: "Document deleted successfully" });
  } catch (error: any) {
    res.status(400).json({
      message: error.message || "Error deleting document",
    });
  }
};

// ===== NUEVOS HANDLERS PARA PERSISTENCIA EN TIEMPO REAL =====

/**
 * Handler para crear solo el encabezado de una dispatch order
 */
export const createDispatchOrderHeaderHandler = async (
  req: TypedRequest<any, any, typeof crearDispatchOrderHeaderSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const data = req.body;

    const dispatchOrder = await service.createDispatchOrderHeader(
      data,
      organizationId,
      usuario,
    );

    res.status(201).json({
      message: "Dispatch order header created successfully",
      dispatchOrder,
    });
  } catch (error: any) {
    console.error("Error creating dispatch order header:", error);
    res.status(400).json({
      message: error.message || "Error creating dispatch order header",
    });
  }
};

/**
 * Handler para agregar un item a una dispatch order
 */
export const addDispatchOrderItemHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderByIdSchema,
    any,
    typeof agregarDispatchOrderItemSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { id } = req.params;
    const itemData = req.body;

    // Obtener el modo de salida de la dispatch order
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      id,
      organizationId,
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found" });
    }

    const modoSalida = itemData.DOUModoSalida;

    const items = await service.addDispatchOrderItem(
      id,
      {
        ...itemData,
        DOULote: itemData.DOULote ?? undefined,
        DOUNroDocumento: itemData.DOUNroDocumento ?? undefined,
      },
      modoSalida,
      organizationId,
      usuario,
      { mes, ano },
    );

    res.status(201).json({
      message: "Item(s) added successfully",
      items,
    });
  } catch (error: any) {
    console.error("Error adding item:", error);
    const errorMessage = error.message || "Error adding item";

    // Try to map to field-specific error
    const fieldError = mapErrorToFieldError(errorMessage);
    if (fieldError) {
      return res.status(400).json({
        message: errorMessage,
        fieldErrors: [fieldError],
      });
    }

    res.status(400).json({
      message: errorMessage,
    });
  }
};

/**
 * Handler para actualizar un item completo
 */
export const updateDispatchOrderItemHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderByIdSchema & typeof getDispatchOrderItemByIdSchema,
    any,
    typeof actualizarDispatchOrderItemSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { id, itemId } = req.params;
    const updateData = req.body;

    if (!updateData) {
      return res.status(400).json({ message: "No data to update" });
    }

    // Obtener la dispatch order para validar que existe
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      id,
      organizationId,
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found" });
    }

    const result = await service.updateDispatchOrderItem(
      id,
      itemId,
      updateData,
      organizationId,
      usuario,
      { mes, ano },
    );

    res.status(200).json({
      message: "Item updated successfully",
      items: result.items || result, // Handle both old and new format
      warnings: result.warnings,
    });
  } catch (error: any) {
    const errorMessage = error.message || "Error updating item";

    // Try to map to field-specific error
    const fieldError = mapErrorToFieldError(errorMessage);
    if (fieldError) {
      return res.status(400).json({
        message: errorMessage,
        fieldErrors: [fieldError],
      });
    }

    res.status(400).json({
      message: errorMessage,
    });
  }
};

/**
 * Handler para eliminar un item de una dispatch order
 */
export const deleteDispatchOrderItemHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderByIdSchema & typeof getDispatchOrderItemByIdSchema,
    any,
    any
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { id, itemId } = req.params;

    await service.deleteDispatchOrderItem(id, itemId, organizationId, usuario, {
      mes,
      ano,
    });

    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting item:", error);
    res.status(400).json({
      message: error.message || "Error deleting item",
    });
  }
};

/**
 * Handler para eliminar una factura en estado DRAFT
 */
export const deleteDispatchOrderHandler = async (
  req: TypedRequest<typeof getDispatchOrderByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteDispatchOrder(id, organizationId);

    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting invoice:", error);
    res.status(400).json({
      message: error.message || "Error deleting invoice",
    });
  }
};

/**
 * Handler para actualizar cantidad devuelta de un item (temporal para tiempo real)
 */
export const updateCantidadDevueltaHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderBySecuenciaSchema &
      typeof getDispatchOrderItemByIdSchema,
    any,
    typeof actualizarCantidadDevueltaSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia, itemId } = req.params;
    const { DOUCantidadDevuelta } = req.body;

    const items = await service.updateCantidadDevuelta(
      secuencia,
      itemId,
      DOUCantidadDevuelta,
      organizationId,
      usuario,
    );

    res.status(200).json({
      message: "Returned quantity updated successfully",
      items,
    });
  } catch (error: any) {
    console.error("Error updating returned quantity:", error);
    res.status(400).json({
      message: error.message || "Error updating returned quantity",
    });
  }
};

/**
 * Handler para obtener movimientos de salida de un dispatch order
 */
export const obtenerMovimientosSalidaHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    const movimientos = await service.obtenerMovimientosSalida(
      secuencia,
      organizationId,
    );

    res.status(200).json({
      movimientos,
    });
  } catch (error: any) {
    console.error("Error getting exit movements:", error);
    res.status(400).json({
      message: error.message || "Error getting exit movements",
    });
  }
};

/**
 * Handler para generar y descargar PDF de una dispatch order
 */
export const generatePDFHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderBySecuenciaSchema,
    any,
    typeof dispatchOrderPdfQuerySchema
  >,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;
    const { variant } = req.query;

    // Generate PDF
    const pdfBuffer = await generateDispatchOrderPDF(
      secuencia,
      organizationId,
      variant,
    );

    // Get dispatch order for filename
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      secuencia,
      organizationId,
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found." });
    }

    // Set response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="dispatch-order-${dispatchOrder.DOGNro}${
        variant === "client" ? "-client" : ""
      }.pdf"`,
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
 * Handler para obtener items disponibles para devolución
 */
export const obtenerItemsDisponiblesDevolucionHandler = async (
  req: TypedRequest<typeof getItemsDisponiblesDevolucionSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    const items = await service.obtenerItemsDisponiblesParaDevolucion(
      secuencia,
      organizationId,
    );

    res.status(200).json({ items });
  } catch (error: any) {
    console.error("Error getting available return items:", error);
    res.status(400).json({
      message: error.message || "Error getting available return items",
    });
  }
};

/**
 * Handler para crear devoluciones
 */
export const crearDevolucionesHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderBySecuenciaSchema,
    any,
    typeof crearDevolucionesSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { secuencia } = req.params;
    const { devoluciones } = req.body;

    const items = await service.crearDevoluciones(
      secuencia,
      devoluciones,
      organizationId,
      usuario,
      mes,
      ano,
    );

    res.status(201).json({
      message: "Returns created successfully",
      items,
    });
  } catch (error: any) {
    console.error("Error creating returns:", error);
    res.status(400).json({
      message: error.message || "Error creating returns",
    });
  }
};

/**
 * Handler para anular dispatch order
 */
export const anularDispatchOrderHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderBySecuenciaSchema,
    any,
    typeof anularDispatchOrderSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { secuencia } = req.params;
    const { razonAnulacion } = req.body;

    const dispatchOrder = await service.anularDispatchOrder(
      secuencia,
      organizationId,
      usuario,
      razonAnulacion,
      mes,
      ano,
    );

    res.status(200).json({
      message: "Dispatch order annulled successfully",
      data: dispatchOrder,
    });
  } catch (error: any) {
    console.error("Error annulling dispatch order:", error);
    res.status(400).json({
      message: error.message || "Error annulling dispatch order",
    });
  }
};

/** Reenvía el documento de una dispatch order (copia del cliente) a un correo elegido por el usuario. */
export const resendDispatchOrderEmailHandler = async (
  req: TypedRequest<
    typeof getDispatchOrderBySecuenciaSchema,
    any,
    typeof resendDocumentBodySchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const { emails, internalCopies } = req.body;

  const dispatchOrder = await service.getDispatchOrderBySecuencia(
    secuencia,
    organizationId,
  );
  if (!dispatchOrder) {
    throw new EntityNotFoundError("Dispatch order not found");
  }
  if (
    dispatchOrder.DOGEstado === EstadoDispatchOrder.DRAFT ||
    dispatchOrder.DOGEstado === EstadoDispatchOrder.VOIDED
  ) {
    throw new EntityValidationError(
      "Only emitted dispatch orders can be sent by email.",
    );
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { name: true },
  });
  const clientName =
    dispatchOrder.cltemae?.CRazonSocial?.trim() ||
    dispatchOrder.cltemae?.CNombreCliente ||
    "Client";
  const pdfBuffer = await generateDispatchOrderPDF(
    secuencia,
    organizationId,
    "client",
  );
  const result = await sendDispatchOrderIssuedClientEmailBatch(
    emails,
    dispatchOrder.DOGNro,
    organization?.name,
    clientName,
    pdfBuffer,
    false,
    { internalCopies },
  );
  assertEmailDelivered(result, emails);

  res
    .status(200)
    .json({ message: `Dispatch order sent to ${emails.join(", ")}.` });
};
