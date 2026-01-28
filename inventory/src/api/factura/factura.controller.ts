import { dispatchOrder } from "./../dispatch-order/dispatch-order.service";
import { Request, Response } from "express";
import * as service from "./factura.service";
import * as documentService from "../documents/documents.service";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  crearFacturaSchema,
  listFacturasSchema,
  getFacturaBySecuenciaSchema,
  registrarPagoSchema,
  registrarNotaDebitoSchema,
  registrarNotaCreditoSchema,
  registrarNotaCreditoConDevolucionSchema,
  getFacturaByIdSchema,
} from "./factura.validator";
import { getDocumentByIdSchema } from "../documents/documents.validator";
import { generateFacturaPDF } from "./pdf/factura-pdf.service";

/**
 * Handler para listar facturas con paginación y filtros
 */
export const listFacturasHandler = async (
  req: TypedRequest<any, typeof listFacturasSchema, any>,
  res: Response,
) => {
  const { organizacionId, usuario } = getContext(req);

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

  const { facturas, total } = await service.listFacturas({
    page,
    limit,
    search,
    estado,
    clienteId,
    vendedorId,
    fechaDesde,
    fechaHasta,
    organizacionId,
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
  const { organizacionId, usuario } = getContext(req);
  const { secuencia } = req.params;

  const factura = await service.getFacturaBySecuencia(
    secuencia,
    organizacionId,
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
  const { organizacionId } = getContext(req);
  const { documentId } = req.params;

  const result = await documentService.getDocumentSignedUrl(
    documentId,
    organizacionId,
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
  const { organizacionId } = getContext(req);
  const { documentId } = req.params;

  await documentService.deleteDocument(documentId, organizacionId);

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
  const { organizacionId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarPago(id, data, organizacionId, usuario);

  res.status(200).json(result);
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
  const { organizacionId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaDebito(
    id,
    data,
    organizacionId,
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
  const { organizacionId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaCredito(
    id,
    data,
    organizacionId,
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
  const { organizacionId } = getContext(req);
  const { id } = req.params;

  const result = await service.obtenerItemsFacturaParaDevolucion(
    id,
    organizacionId,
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
  const { organizacionId, usuario } = getContext(req);
  const { id } = req.params;
  const data = req.body;

  const result = await service.registrarNotaCreditoConDevolucion(
    id,
    data,
    organizacionId,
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
  const { organizacionId } = getContext(req);
  const { id } = req.params;

  const result = await service.getMovimientosCXC(id, organizacionId);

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
    const { organizacionId } = getContext(req);
    const { secuencia } = req.params;

    // Generate PDF
    const pdfBuffer = await generateFacturaPDF(secuencia, organizacionId);

    // Get invoice for filename
    const factura = await service.getFacturaBySecuencia(
      secuencia,
      organizacionId,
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
