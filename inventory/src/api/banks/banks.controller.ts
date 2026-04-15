import type { Response } from "express";
import * as service from "./banks.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  listBanksSchema,
  getBankBySequenceSchema,
  createBankSchema,
  updateBankSchema,
  deleteBankSchema,
} from "./banks.validator.js";

/**
 * Handler to list banks with pagination and search
 */
export const listBanksHandler = async (
  req: TypedRequest<any, typeof listBanksSchema, any>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  const { page = 1, search } = req.query;
  const limit = 50;

  const { banks, total } = await service.listBanks({
    page,
    limit,
    search,
    organizationId,
  });

  res.status(200).json({
    data: banks,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

/**
 * Handler to get a bank by sequence
 */
export const getBankBySequenceHandler = async (
  req: TypedRequest<typeof getBankBySequenceSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;

  const bank = await service.getBankBySequence(secuencia, organizationId);

  res.status(200).json(bank);
};

/**
 * Handler to create a bank
 */
export const createBankHandler = async (
  req: TypedRequest<any, any, typeof createBankSchema>,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const data = req.body;

  const bank = await service.createBank(data, organizationId, usuario);

  res.status(201).json({
    message: "Bank created successfully",
    bank,
  });
};

/**
 * Handler to update a bank
 */
export const updateBankHandler = async (
  req: TypedRequest<
    typeof getBankBySequenceSchema,
    any,
    typeof updateBankSchema
  >,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;
  const data = req.body;

  const bank = await service.updateBank(
    secuencia,
    data,
    organizationId,
    usuario,
  );

  res.status(200).json({
    message: "Bank updated successfully",
    bank,
  });
};

/**
 * Handler to delete a bank
 */
export const deleteBankHandler = async (
  req: TypedRequest<typeof deleteBankSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;

  await service.deleteBank(secuencia, organizationId);

  res.status(204).send();
};
