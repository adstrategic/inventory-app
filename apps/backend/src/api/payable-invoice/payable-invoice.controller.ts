import type { Response } from "express";
import * as service from "./payable-invoice.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  listPayableInvoicesSchema,
  listEligiblePurchaseOrdersSchema,
  getPayableInvoiceBySecuenciaSchema,
  registrarPayableInvoiceSchema,
  registrarPayableInvoiceFromPackageListsSchema,
  registrarPagoPayableSchema,
  registrarNotaCreditoPayableSchema,
  registrarNotaDebitoPayableSchema,
} from "./payable-invoice.validator.js";
import { getPurchaseOrderBySecuenciaSchema } from "../purchase-order/purchase-order.validator.js";

export const listPayableInvoicesHandler = async (
  req: TypedRequest<any, typeof listPayableInvoicesSchema, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const {
    page = 1,
    search,
    estado,
    proveedorId,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
  } = req.query;
  const limit = 10;

  const { payableInvoices, total } = await service.listPayableInvoices({
    page,
    limit,
    search,
    estado,
    proveedorId,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    organizationId,
  });

  res.status(200).json({
    data: payableInvoices,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const listEligiblePurchaseOrdersHandler = async (
  req: TypedRequest<any, typeof listEligiblePurchaseOrdersSchema, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { search, limit = 20 } = req.query;
  const purchaseOrders = await service.listEligiblePurchaseOrders(
    organizationId,
    search,
    limit,
  );
  res.status(200).json(purchaseOrders);
};

export const getPayableInvoiceBySecuenciaHandler = async (
  req: TypedRequest<typeof getPayableInvoiceBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoice = await service.getPayableInvoiceBySecuencia(
    secuencia,
    organizationId,
  );
  res.status(200).json(payableInvoice);
};

export const getByPurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoices = await service.getPayableInvoicesByPurchaseOrder(
    secuencia,
    organizationId,
  );
  res.status(200).json(payableInvoices);
};

export const registrarPayableInvoiceHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema,
    any,
    typeof registrarPayableInvoiceSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoice = await service.registrarPayableInvoice(
    secuencia,
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({
    message: "Payable invoice registered successfully",
    payableInvoice,
  });
};

export const registrarPagoPayableHandler = async (
  req: TypedRequest<
    typeof getPayableInvoiceBySecuenciaSchema,
    any,
    typeof registrarPagoPayableSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoice = await service.registrarPagoPayable(
    secuencia,
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({
    message: "Payment registered successfully",
    payableInvoice,
  });
};

export const registrarNotaCreditoPayableHandler = async (
  req: TypedRequest<
    typeof getPayableInvoiceBySecuenciaSchema,
    any,
    typeof registrarNotaCreditoPayableSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoice = await service.registrarNotaCreditoPayable(
    secuencia,
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({
    message: "Credit note registered successfully",
    payableInvoice,
  });
};

export const registrarNotaDebitoPayableHandler = async (
  req: TypedRequest<
    typeof getPayableInvoiceBySecuenciaSchema,
    any,
    typeof registrarNotaDebitoPayableSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const payableInvoice = await service.registrarNotaDebitoPayable(
    secuencia,
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json({
    message: "Debit note registered successfully",
    payableInvoice,
  });
};

export const getMovimientosCXPHandler = async (
  req: TypedRequest<typeof getPayableInvoiceBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const movimientos = await service.getMovimientosCXP(secuencia, organizationId);
  res.status(200).json(movimientos);
};

export const registrarFromPackageListsHandler = async (
  req: TypedRequest<
    any,
    any,
    typeof registrarPayableInvoiceFromPackageListsSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario, mes, ano } = getContext(req);
  const payableInvoice = await service.registrarPayableInvoiceFromPackageLists(
    req.body,
    organizationId,
    usuario,
    mes,
    ano,
  );
  res.status(201).json({
    message: "Payable invoice registered and inventory costs updated",
    payableInvoice,
  });
};
