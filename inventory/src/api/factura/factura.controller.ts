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
} from "./factura.validator";
import { getDocumentByIdSchema } from "../documents/documents.validator";
// import { generateDispatchOrderPDF } from "./pdf/factura-pdf.service";

/**
 * Handler para listar facturas con paginación y filtros
 */
export const listFacturasHandler = async (
  req: TypedRequest<any, typeof listFacturasSchema, any>,
  res: Response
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
  res: Response
) => {
  const { organizacionId, usuario } = getContext(req);
  const { secuencia } = req.params;

  const factura = await service.getFacturaBySecuencia(
    secuencia,
    organizacionId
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
  res: Response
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
  res: Response
) => {
  const { organizacionId } = getContext(req);
  const { documentId } = req.params;

  const result = await documentService.getDocumentSignedUrl(
    documentId,
    organizacionId,
    false
  );

  res.status(200).json(result);
};

/**
 * Handler para eliminar un documento
 */
export const deleteDocumentHandler = async (
  req: TypedRequest<typeof getDocumentByIdSchema, any, any>,
  res: Response
) => {
  const { organizacionId } = getContext(req);
  const { documentId } = req.params;

  await documentService.deleteDocument(documentId, organizacionId);

  res.status(200).json({ message: "Document deleted successfully" });
};
