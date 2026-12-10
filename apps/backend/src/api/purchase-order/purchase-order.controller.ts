import type { Request, Response } from "express";
import * as service from "./purchase-order.service.js";
import { generatePurchaseOrderPDF } from "./pdf/purchase-order-pdf.service.js";
import { resendDocumentBodySchema } from "../../utils/resend-document.validator.js";
import {
  assertEmailDelivered,
  sendPurchaseOrderEmailBatch,
} from "../../utils/email.service.js";
import { prisma } from "../../core/db.js";
import { EntityValidationError } from "../../errors/EntityErrors.js";
import { EstadoPurchaseOrder } from "../../generated/prisma/enums.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  listPurchaseOrdersSchema,
  getPurchaseOrderBySecuenciaSchema,
  getPurchaseOrderItemByIdSchema,
  crearPurchaseOrderHeaderSchema,
  actualizarPurchaseOrderSchema,
  agregarPurchaseOrderItemSchema,
  actualizarPurchaseOrderItemSchema,
} from "./purchase-order.validator.js";

export const listPurchaseOrdersHandler = async (
  req: TypedRequest<any, typeof listPurchaseOrdersSchema, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const {
    page = 1,
    search,
    estado,
    estadoExcluido,
    tipo,
    proveedorId,
    fechaDesde,
    fechaHasta,
  } = req.query;
  const limit = 10;

  const { purchaseOrders, total } = await service.listPurchaseOrders({
    page,
    limit,
    search,
    estado,
    estadoExcluido,
    tipo,
    proveedorId,
    fechaDesde,
    fechaHasta,
    organizationId,
  });

  res.status(200).json({
    data: purchaseOrders,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getPurchaseOrderBySecuenciaHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;

  const purchaseOrder = await service.getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );
  res.status(200).json(purchaseOrder);
};

export const getSiguienteNumeroHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const siguienteNumero =
    await service.getSiguienteNumeroPurchaseOrder(organizationId);
  res.status(200).json({ siguienteNumero });
};

export const listMainPurchaseOrdersHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const purchaseOrders = await service.listMainPurchaseOrders(
    organizationId,
    search,
  );
  res.status(200).json({ data: purchaseOrders });
};

export const createPurchaseOrderHeaderHandler = async (
  req: TypedRequest<any, any, typeof crearPurchaseOrderHeaderSchema>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const purchaseOrder = await service.crearPurchaseOrderHeader(
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({
    message: "Purchase order header created successfully",
    purchaseOrder,
  });
};

export const updatePurchaseOrderHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema,
    any,
    typeof actualizarPurchaseOrderSchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const purchaseOrder = await service.updatePurchaseOrder(
    secuencia,
    req.body,
    organizationId,
  );
  res
    .status(200)
    .json({ message: "Purchase order updated successfully", purchaseOrder });
};

export const deletePurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  await service.deletePurchaseOrder(secuencia, organizationId);
  res.status(204).send();
};

export const addPurchaseOrderItemHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema,
    any,
    typeof agregarPurchaseOrderItemSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const items = await service.agregarPurchaseOrderItem(
    secuencia,
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({ message: "Item added successfully", items });
};

export const updatePurchaseOrderItemHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema & typeof getPurchaseOrderItemByIdSchema,
    any,
    typeof actualizarPurchaseOrderItemSchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia, itemId } = req.params;
  const items = await service.actualizarPurchaseOrderItem(
    secuencia,
    itemId,
    req.body,
    organizationId,
  );
  res.status(200).json({ message: "Item updated successfully", items });
};

export const deletePurchaseOrderItemHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema & typeof getPurchaseOrderItemByIdSchema,
    any,
    any
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia, itemId } = req.params;
  const items = await service.eliminarPurchaseOrderItem(
    secuencia,
    itemId,
    organizationId,
  );
  res.status(200).json({ message: "Item deleted successfully", items });
};

export const issuePurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const { emails, sendEmail = true, ...headerOverrides } = req.body ?? {};
  const purchaseOrder = await service.issuePurchaseOrder(
    secuencia,
    organizationId,
    headerOverrides,
    emails,
    sendEmail,
  );
  res.status(200).json({
    message: sendEmail
      ? "Purchase order issued successfully"
      : "Purchase order issued without emailing the supplier",
    purchaseOrder,
  });
};

export const reissuePurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const sendEmail: boolean = req.body?.sendEmail ?? true;
  const purchaseOrder = await service.reissuePurchaseOrder(
    secuencia,
    organizationId,
    req.body?.emails,
    sendEmail,
  );
  res.status(200).json({
    message: sendEmail
      ? "Purchase order re-issued and re-sent to the supplier"
      : "Purchase order re-issued without emailing the supplier",
    purchaseOrder,
  });
};

export const voidPurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const purchaseOrder = await service.voidPurchaseOrder(
    secuencia,
    organizationId,
    req.body,
  );
  res.status(200).json({
    message: req.body.sendEmail
      ? "Purchase order voided. The supplier email is on its way."
      : "Purchase order voided without emailing the supplier",
    purchaseOrder,
  });
};

export const generatePDFHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const pdfBuffer = await generatePurchaseOrderPDF(secuencia, organizationId);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="purchase-order-${secuencia}.pdf"`,
  );
  res.status(200).send(pdfBuffer);
};

/** Reenvía el PDF de una purchase order emitida a un correo elegido por el usuario. */
export const resendPurchaseOrderEmailHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema,
    any,
    typeof resendDocumentBodySchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const { emails, internalCopies } = req.body;

  const purchaseOrder = await service.getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );
  if (purchaseOrder.POGEstado === EstadoPurchaseOrder.DRAFT) {
    throw new EntityValidationError(
      "A draft purchase order cannot be sent. Issue it first.",
    );
  }
  if (purchaseOrder.POGEstado === EstadoPurchaseOrder.VOIDED) {
    throw new EntityValidationError("A voided purchase order cannot be re-sent");
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { name: true },
  });
  const pdfBuffer = await generatePurchaseOrderPDF(secuencia, organizationId);
  const result = await sendPurchaseOrderEmailBatch(
    emails,
    purchaseOrder.POGNro,
    organization?.name,
    pdfBuffer,
    { internalCopies },
  );
  assertEmailDelivered(result, emails);

  res
    .status(200)
    .json({ message: `Purchase order sent to ${emails.join(", ")}.` });
};
