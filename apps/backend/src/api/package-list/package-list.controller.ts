import type { Response } from "express";
import * as service from "./package-list.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  getPackageListBySecuenciaSchema,
  registrarPackageListSchema,
} from "./package-list.validator.js";
import { getPurchaseOrderBySecuenciaSchema } from "../purchase-order/purchase-order.validator.js";

export const getPackageListBySecuenciaHandler = async (
  req: TypedRequest<typeof getPackageListBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const packageList = await service.getPackageListBySecuencia(
    secuencia,
    organizationId,
  );
  res.status(200).json(packageList);
};

export const listByPurchaseOrderHandler = async (
  req: TypedRequest<typeof getPurchaseOrderBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const packageLists = await service.listPackageListsByPurchaseOrder(
    secuencia,
    organizationId,
  );
  res.status(200).json(packageLists);
};

export const registrarPackageListHandler = async (
  req: TypedRequest<
    typeof getPurchaseOrderBySecuenciaSchema,
    any,
    typeof registrarPackageListSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario, mes, ano } = getContext(req);
  const { secuencia } = req.params;
  const packageList = await service.registrarPackageList(
    secuencia,
    req.body,
    organizationId,
    usuario,
    mes,
    ano,
  );
  res.status(201).json({
    message: "Package list registered successfully",
    packageList,
  });
};
