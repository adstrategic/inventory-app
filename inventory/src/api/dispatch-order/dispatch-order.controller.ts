import { Request, Response } from "express";
import * as service from "./dispatch-order.service";
import * as documentService from "../dispatch-order-documents/dispatch-order-documents.service";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  crearDispatchOrderSchema,
  actualizarDispatchOrderSchema,
  emitirDispatchOrderSchema,
  listDispatchOrdersSchema,
  getDispatchOrderByIdSchema,
  getDispatchOrderBySecuenciaSchema,
  crearDispatchOrderHeaderSchema,
  agregarDispatchOrderItemSchema,
  actualizarDispatchOrderItemSchema,
  getDispatchOrderItemByIdSchema,
} from "./dispatch-order.validator";
import { getDocumentByIdSchema } from "../dispatch-order-documents/dispatch-order-documents.validator";

/**
 * Maps known error messages to field-specific errors for frontend display
 */
function mapErrorToFieldError(
  errorMessage: string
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
  res: Response
) => {
  try {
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

    const { dispatchOrders, total } = await service.listDispatchOrders({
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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const factura = await service.getDispatchOrderBySecuencia(
      secuencia,
      organizacionId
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
 * Handler para obtener el siguiente número de factura
 */
export const getSiguienteNumeroDispatchOrderHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const siguienteNumero = await service.getSiguienteNumeroDispatchOrder(
      organizacionId
    );

    res.status(200).json({ siguienteNumero });
  } catch (error: any) {
    console.error("Error getting next invoice number:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para crear una nueva factura en estado DRAFT
 */
export const createDispatchOrderHandler = async (
  req: TypedRequest<any, any, typeof crearDispatchOrderSchema>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const data = req.body;

    const result = await service.createDispatchOrder(
      data,
      organizacionId,
      usuario
    );

    res.status(201).json({
      message: "Invoice created successfully in DRAFT state",
      // dispatchOrder: result.dispatchOrder,
      // totals: result.totals,
    });
  } catch (error: any) {
    console.error("Error creating invoice:", error);
    res.status(400).json({
      message: error.message || "Error creating invoice",
    });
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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const factura = await service.updateDispatchOrder(id, data, organizacionId);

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
  res: Response
) => {
  try {
    const { organizacionId } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const factura = await service.emitInvoice(id, organizacionId, data);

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
 * Requiere documentos firmados
 */
export const dispatchOrderHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        message: "At least one document is required to dispatch",
      });
    }

    const result = await service.dispatchOrder(
      secuencia,
      files,
      organizacionId,
      usuario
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
 * Handler para listar documentos de una dispatch order
 */
export const listDispatchOrderDocumentsHandler = async (
  req: TypedRequest<typeof getDispatchOrderBySecuenciaSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId } = getContext(req);
    const { secuencia } = req.params;

    // First get the dispatch order to get its internal ID
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      secuencia,
      organizacionId
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found." });
    }

    const documents = await documentService.listDocuments(
      dispatchOrder.DOGId,
      organizacionId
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
  res: Response
) => {
  try {
    const { organizacionId } = getContext(req);
    const { documentId } = req.params;

    const result = await documentService.getDocumentSignedUrl(
      documentId,
      organizacionId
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
  res: Response
) => {
  try {
    const { organizacionId } = getContext(req);
    const { documentId } = req.params;

    await documentService.deleteDocument(documentId, organizacionId);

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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const data = req.body;

    const dispatchOrder = await service.createDispatchOrderHeader(
      data,
      organizacionId,
      usuario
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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const itemData = req.body;

    // Obtener el modo de salida de la dispatch order
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      id,
      organizacionId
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
      },
      modoSalida,
      organizacionId,
      usuario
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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id, itemId } = req.params;
    const updateData = req.body;

    if (!updateData) {
      return res.status(400).json({ message: "No data to update" });
    }

    // Obtener la dispatch order para validar que existe
    const dispatchOrder = await service.getDispatchOrderBySecuencia(
      id,
      organizacionId
    );

    if (!dispatchOrder) {
      return res.status(404).json({ message: "Dispatch order not found" });
    }

    const items = await service.updateDispatchOrderItem(
      id,
      itemId,
      updateData,
      organizacionId,
      usuario
    );

    res.status(200).json({
      message: "Item updated successfully",
      items,
    });
  } catch (error: any) {
    console.error("Error updating item:", error);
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
  res: Response
) => {
  try {
    const { organizacionId } = getContext(req);
    const { id, itemId } = req.params;

    await service.deleteDispatchOrderItem(id, itemId, organizacionId);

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
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteDispatchOrder(id, organizacionId);

    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting invoice:", error);
    res.status(400).json({
      message: error.message || "Error deleting invoice",
    });
  }
};
