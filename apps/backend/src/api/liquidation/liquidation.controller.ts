import type { Response } from "express";
import { type TypedRequest } from "zod-express-middleware";
import * as service from "./liquidation.service.js";
import { generateLiquidationPDF } from "./pdf/liquidation-pdf.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import {
  getLiquidationBySecuenciaSchema,
  updateLiquidationNotesSchema,
} from "./liquidation.validator.js";

export const getLiquidationHandler = async (
  req: TypedRequest<typeof getLiquidationBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;

  const liquidation = await service.getLiquidationData(
    secuencia,
    organizationId,
  );
  res.status(200).json(liquidation);
};

export const updateNotesHandler = async (
  req: TypedRequest<
    typeof getLiquidationBySecuenciaSchema,
    any,
    typeof updateLiquidationNotesSchema
  >,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const { notes } = req.body;

  await service.updateLiquidationNotes(secuencia, notes, organizationId);

  const liquidation = await service.getLiquidationData(
    secuencia,
    organizationId,
  );
  res.status(200).json(liquidation);
};

export const generatePDFHandler = async (
  req: TypedRequest<typeof getLiquidationBySecuenciaSchema, any, any>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { secuencia } = req.params;
  const pdfBuffer = await generateLiquidationPDF(secuencia, organizationId);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="liquidation-${secuencia}.pdf"`,
  );
  res.status(200).send(pdfBuffer);
};
