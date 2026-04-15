import type { Request, Response } from "express";
import * as service from "./saldos-facturas.service.js";
import * as documentService from "../documents/documents.service.js";
import { DocumentType } from "../../generated/prisma/client.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  actualizarSaldosFacturaSchema,
  listSaldosFacturasSchema,
  getFacturaByIdSchema,
  getFacturaBySecuenciaSchema,
  crearSaldosFacturaHeaderSchema,
  agregarSaldosFacturaItemSchema,
  actualizarSaldosFacturaItemSchema,
  getFacturaItemByIdSchema,
} from "./saldos-facturas.validator.js";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";
// import { generateDispatchOrderPDF } from "./pdf/factura-pdf.service";

/**
 * Handler para listar facturas con paginación y filtros
 */
export const listSaldosFacturasHandler = async (
  req: TypedRequest<any, typeof listSaldosFacturasSchema, any>,
  res: Response,
) => {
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

  const { facturas, total } = await service.listSaldosFacturas({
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
export const getSaldosFacturaBySecuenciaHandler = async (
  req: TypedRequest<typeof getFacturaBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;

  const factura = await service.getSaldosFacturaBySecuencia(
    secuencia,
    organizationId,
  );

  if (!factura) {
    return res.status(404).json({ message: "Invoice not found." });
  }

  res.status(200).json(factura);
};

/**
 * Handler para obtener el siguiente número de factura
 */
export const getSiguienteNumeroFacturaHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const siguienteNumero =
      await service.getSiguienteNumeroFactura(organizationId);

    res.status(200).json({ siguienteNumero });
  } catch (error: any) {
    console.error("Error getting next invoice number:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para actualizar una factura en estado DRAFT
 * NOTA: Esta función está deshabilitada. Usar los endpoints de items individuales en su lugar.
 */
export const updateSaldosFacturaHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof actualizarSaldosFacturaSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const factura = await service.updateSaldosFactura(id, data, organizationId);

  res.status(200).json({
    message: "Invoice updated successfully",
    factura,
  });
};

/**
 * Handler para listar documentos de una factura
 */
export const listFacturaDocumentsHandler = async (
  req: TypedRequest<typeof getFacturaBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;

  // First get the factura to get its internal ID
  const factura = await service.getSaldosFacturaBySecuencia(
    secuencia,
    organizationId,
  );

  if (!factura) {
    return res.status(404).json({ message: "Factura not found." });
  }

  const documents = await documentService.listDocumentsForDocument(
    DocumentType.DISPATCH_ORDER,
    factura.FGId,
    organizationId,
  );

  res.status(200).json({ documents });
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

// ===== NUEVOS HANDLERS PARA PERSISTENCIA EN TIEMPO REAL =====

/**
 * Handler para crear solo el encabezado de una factura
 */
export const createSaldosFacturaHeaderHandler = async (
  req: TypedRequest<any, any, typeof crearSaldosFacturaHeaderSchema>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const data = req.body;

  const factura = await service.createSaldosFacturaHeader(
    data,
    organizationId,
    usuario,
  );

  res.status(201).json({
    message: "Factura header created successfully",
    factura,
  });
};

/**
 * Handler para agregar un item a una factura
 */
export const addSaldosFacturaItemHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema,
    any,
    typeof agregarSaldosFacturaItemSchema
  >,
  res: Response,
) => {
  // try {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;
  const itemData = req.body;

  // Obtener la factura
  const factura = await service.getSaldosFacturaBySecuencia(id, organizationId);

  if (!factura) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  const items = await service.addSaldosFacturaItem(
    id,
    itemData,
    organizationId,
    usuario,
  );

  res.status(201).json({
    message: "Item(s) added successfully",
    items,
  });
  // } catch (error: any) {
  //   console.error("Error adding item:", error);
  //   const errorMessage = error.message || "Error adding item";

  //   // Try to map to field-specific error
  //   const fieldError = mapErrorToFieldError(errorMessage);
  //   if (fieldError) {
  //     return res.status(400).json({
  //       message: errorMessage,
  //       fieldErrors: [fieldError],
  //     });
  //   }

  //   res.status(400).json({
  //     message: errorMessage,
  //   });
  // }
};

/**
 * Handler para actualizar un item completo
 */
export const updateSaldosFacturaItemHandler = async (
  req: TypedRequest<
    typeof getFacturaByIdSchema & typeof getFacturaItemByIdSchema,
    any,
    typeof actualizarSaldosFacturaItemSchema
  >,
  res: Response,
) => {
  // try {
  const { organizationId, usuario } = getContext(req);
  const { id, itemId } = req.params;
  const updateData = req.body;

  if (!updateData) {
    return res.status(400).json({ message: "No data to update" });
  }

  // Obtener la factura para validar que existe
  const factura = await service.getSaldosFacturaBySecuencia(id, organizationId);

  if (!factura) {
    return res.status(404).json({ message: "Factura not found" });
  }

  const items = await service.updateSaldosFacturaItem(
    id,
    itemId,
    updateData,
    organizationId,
    usuario,
  );

  res.status(200).json({
    message: "Item updated successfully",
    items,
  });
  // } catch (error: any) {
  //   console.error("Error updating item:", error);
  //   const errorMessage = error.message || "Error updating item";

  //   // Try to map to field-specific error
  //   const fieldError = mapErrorToFieldError(errorMessage);
  //   if (fieldError) {
  //     return res.status(400).json({
  //       message: errorMessage,
  //       fieldErrors: [fieldError],
  //     });
  //   }

  //   res.status(400).json({
  //     message: errorMessage,
  //   });
  // }
};

/**
 * Handler para eliminar una factura en estado DRAFT
 */
export const deleteSaldosFacturaHandler = async (
  req: TypedRequest<typeof getFacturaByIdSchema, any, any>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { id } = req.params;

  await service.deleteSaldosFactura(id, organizationId);

  res.status(204).send();
};
